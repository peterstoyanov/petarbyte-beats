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
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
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
  type App,
  type Launch,
} from './simulator.ts';
import { CLIPS, type Clip } from './src/video/clips.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const FOOTAGE = join(ROOT, 'store/out/footage');
/** The files a clip changes in the app's documents, put back when the clips are done. */
const SAVED_FILES = ['onboarding.json', 'theme.txt'] as const;
/** The app's own look, which the store art uses too. */
const THEME = 'os';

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
