/**
 * Makes the promo video from the recordings store:capture made of the app.
 *
 *   npm run store:video                       writes store/out/promo.mp4
 *   npm run store:video -- --stills 2,12.5    writes the frames at those times, to look at
 *
 * The film draws the sequencer with three.js, puts the app's recordings on a phone, renders the
 * songs through the app's own audio code and encodes it all, in Chrome. It needs Google Chrome
 * installed; it does not download a browser.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build, type Metafile } from 'esbuild';
import { chromium, type Page } from 'playwright-core';

import { serve, type ServedFile } from './serve.ts';
import { CLIPS } from './src/video/clips.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const OUT = join(ROOT, 'store/out');
const FOOTAGE = join(OUT, 'footage');
const FILM = join(OUT, 'promo.mp4');
const FONT = join(
  ROOT,
  'node_modules/@expo-google-fonts/share-tech-mono/400Regular/ShareTechMono_400Regular.ttf',
);
/** The film is drawn at 1080p; three.js draws at twice that, and is halved, as the still is. */
const VIEWPORT = { width: 1920, height: 1080 } as const;
const SUPERSAMPLING = 2;
/** Drawing and encoding every frame takes minutes; a hang takes longer than this. */
const DONE_TIMEOUT_MS = 30 * 60_000;
/** The types the bundle's files are served as, by their endings. */
const TYPES: Readonly<Record<string, string>> = {
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

/**
 * The page's script: the film, three.js, mediabunny, and the app's own code for its songs. The app
 * plays sound through react-native-audio-api, which the browser's Web Audio stands in for, and its
 * sounds are bundled as files beside the script.
 */
const bundle = async (outDir: string): Promise<Record<string, ServedFile>> => {
  const { metafile } = await build({
    entryPoints: { main: join(HERE, 'src/video/main.ts') },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'chrome120',
    tsconfig: join(HERE, 'tsconfig.json'),
    alias: { 'react-native-audio-api': join(HERE, 'src/video/webAudio.ts') },
    loader: { '.mp3': 'file', '.wav': 'file', '.cs': 'text' },
    publicPath: '/',
    outdir: outDir,
    metafile: true,
    legalComments: 'none',
    logLevel: 'warning',
  });
  return servedOutputs(metafile, outDir);
};

const servedOutputs = (metafile: Metafile, outDir: string): Record<string, ServedFile> =>
  Object.fromEntries(
    Object.keys(metafile.outputs).flatMap((output) => {
      const path = join(process.cwd(), output);
      const type = TYPES[path.slice(path.lastIndexOf('.'))];
      return type === undefined ? [] : [[`/${relative(outDir, path)}`, { path, type }]];
    }),
  );

const recordings = (): Record<string, ServedFile> =>
  Object.fromEntries(
    Object.keys(CLIPS).map((name) => [
      `/footage/${name}.mov`,
      { path: join(FOOTAGE, `${name}.mov`), type: 'video/quicktime' },
    ]),
  );

/** Waits for the page to say it is done, or fails with what went wrong in it. */
const waitUntilDone = async (page: Page): Promise<void> => {
  await page.waitForFunction(
    () => document.body.dataset.ready === 'true' || document.body.dataset.failed !== undefined,
    undefined,
    { timeout: DONE_TIMEOUT_MS, polling: 1000 },
  );
  const failure = await page.evaluate(() => document.body.dataset.failed);
  if (failure !== undefined) throw new Error(`The film failed: ${failure}`);
};

/** The times given after --stills, or none to make the whole film. */
const stillsAsked = (): string | undefined => {
  const index = process.argv.indexOf('--stills');
  if (index === -1) return undefined;
  const times = process.argv[index + 1];
  if (times === undefined || !/^\d+(\.\d+)?(,\d+(\.\d+)?)*$/.test(times)) {
    throw new Error('Give --stills the times to draw, in seconds, such as 2,12.5.');
  }
  return times;
};

/** Where each still asked for is written: store/out/stills, named by its time. */
const stillUploads = (stills: string): Record<string, string> =>
  Object.fromEntries(
    stills.split(',').map((time) => {
      const name = `${Number(time).toFixed(2)}.png`;
      return [`/out/stills/${name}`, join(OUT, 'stills', name)];
    }),
  );

const main = async () => {
  const stills = stillsAsked();
  const outDir = await mkdtemp(join(tmpdir(), 'store-video-'));
  const server = await serve({
    files: {
      '/': { path: join(HERE, 'video.html'), type: 'text/html; charset=utf-8' },
      '/share-tech-mono.ttf': { path: FONT, type: 'font/ttf' },
      ...(await bundle(outDir)),
      ...recordings(),
    },
    uploads: stills === undefined ? { '/out/promo.mp4': FILM } : stillUploads(stills),
  });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SUPERSAMPLING });
    await page.exposeFunction('reportProgress', (message: string) => {
      process.stdout.write(`${message}\n`);
    });
    await page.goto(stills === undefined ? `${server.url}/` : `${server.url}/?stills=${stills}`);
    await waitUntilDone(page);
    process.stdout.write(
      stills === undefined
        ? `Wrote ${relative(ROOT, FILM)}\n`
        : `Wrote the stills to ${relative(ROOT, join(OUT, 'stills'))}\n`,
    );
  } finally {
    await browser.close();
    await server.close();
    await rm(outDir, { recursive: true, force: true });
  }
};

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
  );
  process.exitCode = 1;
});
