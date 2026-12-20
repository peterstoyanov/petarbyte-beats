/**
 * Takes the store's screenshots from the booted iOS Simulator, in every language the app speaks,
 * into store/out/screens/<language>/<shot>.png, where npm run store:frames takes them from. Each
 * is also the way to look at a screen in every language before a release.
 *
 *   npm run store:screens                  with a release build of the app installed
 *   npm run store:screens -- --dev-client  with a development build, while Metro serves the
 *                                          production bundle:
 *                                          npx expo start --dev-client --no-dev --minify
 *   npm run store:screens -- --only=bg     one language
 *
 * Each shot saves the answers it needs and the language in the app's documents, starts the app
 * afresh and opens its screen by its address. What the app had saved is put back afterwards, and
 * so is the status bar.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  APP,
  bootedDevice,
  documentsOf,
  launchApp,
  launchFromArguments,
  pause,
  readIfThere,
  simctl,
  STATUS_BAR,
  type Launch,
} from './simulator.ts';
import { SHOTS, type Shot } from './src/screens/shots.ts';
// Node runs this script as it is, without the app's path aliases.
import { LOCALES, type Locale } from '../../src/domain/i18n/locales.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const SCREENS = join(ROOT, 'store/out/screens');
/** The files a shot changes in the app's documents, put back when the shots are done. */
const SAVED_FILES = ['onboarding.json', 'theme.txt', 'language.txt'] as const;
/** The app's own look, which the store art uses too. */
const THEME = 'os';

type Device = { readonly udid: string; readonly launch: Launch; readonly documents: string };

const takeShot = async (device: Device, locale: Locale, name: string, shot: Shot) => {
  await writeFile(join(device.documents, 'onboarding.json'), JSON.stringify(shot.onboarding));
  await writeFile(join(device.documents, 'theme.txt'), THEME);
  await writeFile(join(device.documents, 'language.txt'), locale);
  await launchApp(device.udid, APP, device.launch);
  if (shot.address !== '/') await simctl('openurl', device.udid, `${APP.scheme}://${shot.address}`);
  await pause(shot.seconds);
  const file = join(SCREENS, locale, `${name}.png`);
  await simctl('io', device.udid, 'screenshot', '--type=png', file);
  process.stdout.write(`Took ${file.slice(ROOT.length + 1)}\n`);
};

const localesFromArguments = (args: readonly string[]): readonly Locale[] => {
  const only = args.find((arg) => arg.startsWith('--only='))?.split('=')[1];
  return LOCALES.filter((locale) => only === undefined || locale === only);
};

const main = async () => {
  const args = process.argv.slice(2);
  const udid = await bootedDevice();
  const documents = await documentsOf(udid, APP);
  const device: Device = { udid, launch: launchFromArguments(args), documents };
  const saved = await Promise.all(
    SAVED_FILES.map(async (name) => ({ name, text: await readIfThere(join(documents, name)) })),
  );
  await simctl('status_bar', udid, 'override', ...STATUS_BAR);
  try {
    for (const locale of localesFromArguments(args)) {
      await mkdir(join(SCREENS, locale), { recursive: true });
      for (const [name, shot] of Object.entries(SHOTS)) {
        await takeShot(device, locale, name, shot);
      }
    }
  } finally {
    await simctl('status_bar', udid, 'clear');
    for (const { name, text } of saved) {
      const path = join(documents, name);
      await (text === undefined ? rm(path, { force: true }) : writeFile(path, text));
    }
  }
};

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
  );
  process.exitCode = 1;
});
