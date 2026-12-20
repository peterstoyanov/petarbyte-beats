/**
 * Lays the screenshots store:screens took out as the stores show them, with a headline in each
 * language above the phone, and writes them where each store's upload takes them from:
 *
 *   fastlane/screenshots/<App Store locale>/<shot>.png                       1320 x 2868
 *   fastlane/metadata/android/<Play locale>/images/phoneScreenshots/<shot>.png  1080 x 1920
 *
 *   npm run store:frames
 *
 * App Store Connect has no Bulgarian, so Bulgarian goes to Google Play only. It needs Google
 * Chrome installed; it does not download a browser.
 */
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { chromium, type Page } from 'playwright-core';
import { PNG } from 'pngjs';

import { serve, type ServedFile } from './serve.ts';
import { FRAME_SIZES, isFrameSize, type FrameSize } from './src/frames/sizes.ts';
import { SHOTS } from './src/screens/shots.ts';
// Node runs this script as it is, without the app's path aliases.
import { LOCALES, type Locale } from '../../src/domain/i18n/locales.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const SCREENS = join(ROOT, 'store/out/screens');
const FONT = join(
  ROOT,
  'node_modules/@expo-google-fonts/share-tech-mono/400Regular/ShareTechMono_400Regular.ttf',
);
const READY_TIMEOUT_MS = 30_000;

/** Where each language's pictures go in each store, by the store's own locale codes. */
const STORE_LOCALES: Readonly<Record<FrameSize, Readonly<Record<Locale, readonly string[]>>>> = {
  apple: { en: ['en-US'], bg: [], es: ['es-ES', 'es-MX'], de: ['de-DE'] },
  play: { en: ['en-US'], bg: ['bg'], es: ['es-ES', 'es-419'], de: ['de-DE'] },
};

const folderOf = (size: FrameSize, storeLocale: string): string =>
  size === 'apple'
    ? join(ROOT, 'fastlane/screenshots', storeLocale)
    : join(ROOT, 'fastlane/metadata/android', storeLocale, 'images/phoneScreenshots');

const bundle = async (outDir: string): Promise<string> => {
  const outfile = join(outDir, 'main.js');
  await build({
    entryPoints: [join(HERE, 'src/frames/main.ts')],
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

/** The screenshots taken, each served at the path the page asks for it by. */
const servedScreens = async (): Promise<Record<string, ServedFile>> => {
  const served: Record<string, ServedFile> = {};
  for (const locale of LOCALES) {
    const names = await readdir(join(SCREENS, locale)).catch(() => []);
    for (const name of names) {
      served[`/screens/${locale}/${name}`] = {
        path: join(SCREENS, locale, name),
        type: 'image/png',
      };
    }
  }
  return served;
};

const waitUntilReady = async (page: Page): Promise<void> => {
  await page.waitForFunction(
    () => document.body.dataset.ready === 'true' || document.body.dataset.failed !== undefined,
    undefined,
    { timeout: READY_TIMEOUT_MS },
  );
  const failure = await page.evaluate(() => document.body.dataset.failed);
  if (failure !== undefined) throw new Error(`The frame failed to draw: ${failure}`);
};

/** A 24-bit PNG without alpha, which both stores take. */
const opaque = (picture: Buffer): Buffer => {
  const png = PNG.sync.read(picture);
  return PNG.sync.write(png, { colorType: 2, inputColorType: 6, inputHasAlpha: true });
};

const main = async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'store-frames-'));
  const script = await bundle(outDir);
  const server = await serve({
    files: {
      '/': { path: join(HERE, 'frames.html'), type: 'text/html; charset=utf-8' },
      '/main.js': { path: script, type: 'text/javascript; charset=utf-8' },
      '/share-tech-mono.ttf': { path: FONT, type: 'font/ttf' },
      ...(await servedScreens()),
    },
  });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [size, { width, height }] of Object.entries(FRAME_SIZES)) {
      if (!isFrameSize(size)) continue;
      const page = await browser.newPage({ viewport: { width, height } });
      for (const locale of LOCALES) {
        const folders = STORE_LOCALES[size][locale].map((storeLocale) =>
          folderOf(size, storeLocale),
        );
        if (folders.length === 0) continue;
        for (const shot of Object.keys(SHOTS)) {
          await page.goto(`${server.url}/?shot=${shot}&locale=${locale}&size=${size}`);
          await waitUntilReady(page);
          const picture = opaque(await page.screenshot({ type: 'png' }));
          for (const folder of folders) {
            await mkdir(folder, { recursive: true });
            await writeFile(join(folder, `${shot}.png`), picture);
          }
          process.stdout.write(`Framed ${size} ${locale} ${shot}\n`);
        }
      }
      await page.close();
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
