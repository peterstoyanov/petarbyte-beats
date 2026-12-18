/**
 * Records the app's screens for the promo video, from the booted iOS Simulator, into
 * store/out/footage, where npm run store:video takes them from.
 *
 *   npm run store:capture                  with a release build of the app installed
 *   npm run store:capture -- --dev-client  with a development build, while Metro serves the
 *                                          production bundle:
 *                                          npx expo start --dev-client --no-dev --minify
 *
 * Each clip saves the answers it needs in the app's documents, starts the app afresh, then records
 * as it opens a screen by its address. The simulator records the picture only; the film's sound is
 * rendered from the app's own audio code instead. What the app had saved is put back afterwards,
 * and so is the status bar.
 */
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import APP_CONFIG from '../../app.json' with { type: 'json' };
import { CLIPS, type Clip } from './src/video/clips.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const FOOTAGE = join(ROOT, 'store/out/footage');
const DEFAULT_METRO = 'http://localhost:8081';
/**
 * How long the app takes from launch to its first screen, waited for before recording, so the
 * footage holds no splash screen: a development build loads its bundle from Metro first.
 */
const LOAD_SECONDS = { release: 4, devClient: 22 } as const;
/** The files a clip changes in the app's documents, put back when the clips are done. */
const SAVED_FILES = ['onboarding.json', 'theme.txt'] as const;
/** The app's own look, which the store art uses too. */
const THEME = 'os';
/** The status bar as product pictures show it: full, quiet, at 9:41. */
const STATUS_BAR = [
  ['--time', '9:41'],
  ['--batteryState', 'discharging'],
  ['--batteryLevel', '100'],
  ['--cellularMode', 'active'],
  ['--cellularBars', '4'],
  ['--wifiBars', '3'],
  ['--dataNetwork', 'wifi'],
].flat();

/** The app's id and its address scheme, as the build has them. */
const APP = { bundleId: APP_CONFIG.expo.ios.bundleIdentifier, scheme: APP_CONFIG.expo.scheme };
type App = typeof APP;
type Launch = { readonly kind: 'release' } | { readonly kind: 'devClient'; readonly metro: string };

const simctl = async (...args: readonly string[]): Promise<string> =>
  (await promisify(execFile)('xcrun', ['simctl', ...args])).stdout;

const pause = (seconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/** A booted simulator, as simctl lists it: "iPhone 18 Pro (UDID) (Booted)". */
const BOOTED = /\(([0-9A-F-]{36})\) \(Booted\)/;

const bootedDevice = async (): Promise<string> => {
  const udid = BOOTED.exec(await simctl('list', 'devices', 'booted'))?.[1];
  if (udid === undefined)
    throw new Error('No simulator is booted. Boot one with the app installed.');
  return udid;
};

/** The app's documents, where it keeps what the person chose. */
const documentsOf = async (udid: string, app: App): Promise<string> =>
  join((await simctl('get_app_container', udid, app.bundleId, 'data')).trim(), 'Documents');

const readIfThere = (path: string): Promise<string | undefined> =>
  readFile(path, 'utf8').catch(() => undefined);

/** Records the screen until stopped, once the simulator says it has started. */
const startRecording = async (udid: string, file: string) => {
  const recorder: ChildProcess = spawn('xcrun', [
    'simctl',
    'io',
    udid,
    'recordVideo',
    '--codec=h264',
    '--force',
    file,
  ]);
  await new Promise<void>((resolve, reject) => {
    recorder.stderr?.on('data', (chunk: Buffer) => {
      if (chunk.toString().includes('Recording started')) resolve();
    });
    recorder.once('exit', (code) =>
      reject(new Error(`The recording stopped at once (${String(code)}).`)),
    );
  });
  return async () => {
    const exited = once(recorder, 'exit');
    recorder.kill('SIGINT');
    await exited;
  };
};

/** Starts the app afresh, so it reads the answers just saved, and waits for its first screen. */
const launchApp = async (udid: string, app: App, launch: Launch) => {
  await simctl('terminate', udid, app.bundleId).catch(() => undefined);
  if (launch.kind === 'release') {
    await simctl('launch', udid, app.bundleId);
  } else {
    // The launcher loads the bundle from Metro; the flag hides its tools button for this run only.
    const metro = encodeURIComponent(launch.metro);
    await simctl(
      'openurl',
      udid,
      `${app.scheme}://expo-development-client/?url=${metro}&__expo_disable_fab=1`,
    );
  }
  await pause(LOAD_SECONDS[launch.kind]);
};

const recordClip = async (udid: string, app: App, launch: Launch, name: string, clip: Clip) => {
  const documents = await documentsOf(udid, app);
  await writeFile(join(documents, 'onboarding.json'), JSON.stringify(clip.onboarding));
  await writeFile(join(documents, 'theme.txt'), THEME);
  await launchApp(udid, app, launch);
  const file = join(FOOTAGE, `${name}.mov`);
  const stop = await startRecording(udid, file);
  try {
    // The first screen is already showing; any other is opened by its address, as a link would.
    if (clip.address !== '/') await simctl('openurl', udid, `${app.scheme}://${clip.address}`);
    await pause(clip.seconds);
  } finally {
    await stop();
  }
  process.stdout.write(`Recorded ${file.slice(ROOT.length + 1)}\n`);
};

const launchFromArguments = (args: readonly string[]): Launch => {
  const devClient = args.find((arg) => arg.startsWith('--dev-client'));
  if (devClient === undefined) return { kind: 'release' };
  const [, metro = DEFAULT_METRO] = devClient.split('=');
  return { kind: 'devClient', metro };
};

const main = async () => {
  const launch = launchFromArguments(process.argv.slice(2));
  const udid = await bootedDevice();
  const documents = await documentsOf(udid, APP);
  const saved = await Promise.all(
    SAVED_FILES.map(async (name) => ({ name, text: await readIfThere(join(documents, name)) })),
  );
  await mkdir(FOOTAGE, { recursive: true });
  await simctl('status_bar', udid, 'override', ...STATUS_BAR);
  try {
    for (const [name, clip] of Object.entries(CLIPS)) {
      await recordClip(udid, APP, launch, name, clip);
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
