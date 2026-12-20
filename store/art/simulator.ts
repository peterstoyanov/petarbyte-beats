/**
 * The iOS Simulator as the store scripts drive it: the booted device, the app's documents, a
 * fresh launch and a quiet status bar.
 */
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

import APP_CONFIG from '../../app.json' with { type: 'json' };

const DEFAULT_METRO = 'http://localhost:8081';
/**
 * How long the app takes from launch to its first screen: a development build loads its bundle
 * from Metro first.
 */
const LOAD_SECONDS = { release: 4, devClient: 22 } as const;
/** The status bar as product pictures show it: full, quiet, at 9:41. */
export const STATUS_BAR = [
  ['--time', '9:41'],
  ['--batteryState', 'discharging'],
  ['--batteryLevel', '100'],
  ['--cellularMode', 'active'],
  ['--cellularBars', '4'],
  ['--wifiBars', '3'],
  ['--dataNetwork', 'wifi'],
].flat();

/** The app's id and its address scheme, as the build has them. */
export const APP = {
  bundleId: APP_CONFIG.expo.ios.bundleIdentifier,
  scheme: APP_CONFIG.expo.scheme,
};
export type App = typeof APP;
export type Launch =
  { readonly kind: 'release' } | { readonly kind: 'devClient'; readonly metro: string };

export const simctl = async (...args: readonly string[]): Promise<string> =>
  (await promisify(execFile)('xcrun', ['simctl', ...args])).stdout;

export const pause = (seconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/** A booted simulator, as simctl lists it: "iPhone 18 Pro (UDID) (Booted)". */
const BOOTED = /\(([0-9A-F-]{36})\) \(Booted\)/;

export const bootedDevice = async (): Promise<string> => {
  const udid = BOOTED.exec(await simctl('list', 'devices', 'booted'))?.[1];
  if (udid === undefined)
    throw new Error('No simulator is booted. Boot one with the app installed.');
  return udid;
};

/** The app's documents, where it keeps what the person chose. */
export const documentsOf = async (udid: string, app: App): Promise<string> =>
  join((await simctl('get_app_container', udid, app.bundleId, 'data')).trim(), 'Documents');

export const readIfThere = (path: string): Promise<string | undefined> =>
  readFile(path, 'utf8').catch(() => undefined);

/** Starts the app afresh, so it reads the answers just saved, and waits for its first screen. */
export const launchApp = async (udid: string, app: App, launch: Launch) => {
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

/** A release build, or a development one loading from Metro: --dev-client[=address]. */
export const launchFromArguments = (args: readonly string[]): Launch => {
  const devClient = args.find((arg) => arg.startsWith('--dev-client'));
  if (devClient === undefined) return { kind: 'release' };
  const [, metro = DEFAULT_METRO] = devClient.split('=');
  return { kind: 'devClient', metro };
};
