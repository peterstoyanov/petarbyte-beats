/**
 * Draws the store art from the three.js scene in store/art/src.
 *
 *   npm run store:art              writes the Google Play feature graphic
 *   npm run store:art -- --live    opens the scene in Chrome, playing, to watch the animation
 *
 * It needs Google Chrome installed; it does not download a browser.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { chromium, type Page } from 'playwright-core';
import { PNG } from 'pngjs';

import { downsampleByTwo } from './downsample.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
/** Google Play's size for the feature graphic. The still is drawn at twice this and halved. */
const SIZE = { width: 1024, height: 500 } as const;
const SUPERSAMPLING = 2;
const FEATURE_GRAPHIC = join(ROOT, 'fastlane/metadata/android/en-US/images/featureGraphic.png');
const FONT = join(
  ROOT,
  'node_modules/@expo-google-fonts/share-tech-mono/400Regular/ShareTechMono_400Regular.ttf',
);
/** Long enough for a software renderer to compile every shader, short enough to notice a hang. */
const READY_TIMEOUT_MS = 60_000;

type ServedFile = { readonly path: string; readonly type: string };

/** The page's script, bundled with three.js and the app modules it reads the beat from. */
const bundle = async (outDir: string): Promise<string> => {
  const outfile = join(outDir, 'main.js');
  await build({
    entryPoints: [join(HERE, 'src/main.ts')],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'chrome120',
    tsconfig: join(HERE, 'tsconfig.json'),
    outfile,
    legalComments: 'none',
    logLevel: 'warning',
  });
  return outfile;
};

/**
 * Serves exactly these files on 127.0.0.1, at a free port: nothing else on the machine can be
 * asked for, and nothing outside it can ask.
 */
const serve = async (files: Readonly<Record<string, ServedFile>>) => {
  const server: Server = createServer((request, response) => {
    const file = files[new URL(request.url ?? '/', 'http://127.0.0.1').pathname];
    if (file === undefined) {
      response.writeHead(404).end();
      return;
    }
    readFile(file.path).then(
      (body) => response.writeHead(200, { 'content-type': file.type }).end(body),
      () => response.writeHead(500).end(),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('The server has no port.');
  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

/** Waits for the page to say it is drawn, or fails with what went wrong in it. */
const waitUntilReady = async (page: Page): Promise<void> => {
  await page.waitForFunction(
    () => document.body.dataset.ready === 'true' || document.body.dataset.failed !== undefined,
    undefined,
    { timeout: READY_TIMEOUT_MS },
  );
  const failure = await page.evaluate(() => document.body.dataset.failed);
  if (failure !== undefined) throw new Error(`The art failed to draw: ${failure}`);
};

/** The still as Google Play wants it: 1024 x 500, a 24-bit PNG without alpha. */
const writeFeatureGraphic = async (page: Page): Promise<void> => {
  const drawn = PNG.sync.read(await page.screenshot({ type: 'png' }));
  const halved = downsampleByTwo({ width: drawn.width, height: drawn.height, data: drawn.data });
  const png = new PNG({ width: halved.width, height: halved.height });
  png.data = Buffer.from(halved.data);
  await mkdir(dirname(FEATURE_GRAPHIC), { recursive: true });
  await writeFile(
    FEATURE_GRAPHIC,
    PNG.sync.write(png, { colorType: 2, inputColorType: 2, inputHasAlpha: false }),
  );
  process.stdout.write(`Wrote ${FEATURE_GRAPHIC.slice(ROOT.length + 1)}\n`);
};

const main = async () => {
  const isLive = process.argv.includes('--live');
  const outDir = await mkdtemp(join(tmpdir(), 'store-art-'));
  const script = await bundle(outDir);
  const server = await serve({
    '/': { path: join(HERE, 'index.html'), type: 'text/html; charset=utf-8' },
    '/main.js': { path: script, type: 'text/javascript; charset=utf-8' },
    '/share-tech-mono.ttf': { path: FONT, type: 'font/ttf' },
  });
  const browser = await chromium.launch({ channel: 'chrome', headless: !isLive });
  try {
    const page = await browser.newPage({
      viewport: SIZE,
      deviceScaleFactor: isLive ? 1 : SUPERSAMPLING,
    });
    await page.goto(isLive ? `${server.url}/` : `${server.url}/?capture`);
    await waitUntilReady(page);
    if (isLive) {
      process.stdout.write('Playing. Close the window to stop.\n');
      await page.waitForEvent('close', { timeout: 0 });
    } else {
      await writeFeatureGraphic(page);
    }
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
