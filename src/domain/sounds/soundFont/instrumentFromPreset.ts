import { releaseWithin, type KeyZone, type YourInstrument } from '@/domain/sounds/yourInstrument';

import type { PresetZone } from './presetZones';

/** A recording to copy out of the SoundFont into a file of its own, in frames of its data. */
export type RecordingToCopy = {
  readonly file: string;
  readonly start: number;
  readonly end: number;
  readonly sampleRate: number;
};

/** A preset made into an instrument of your own, and the recordings it needs copied. */
export type PresetInstrument = {
  readonly instrument: YourInstrument;
  readonly recordings: readonly RecordingToCopy[];
};

const BYTES_PER_FRAME = 2;
/**
 * The most a preset's recordings may take. A phone holds them decoded while the song plays, at
 * twice this, and the largest pianos in free SoundFonts fit well inside it.
 */
export const LARGEST_PRESET_BYTES = 96 * 1024 * 1024;

/**
 * The preset as an instrument of your own: each zone keeps its keys, tuning, loop and envelope,
 * and each recording the zones share is copied once. Undefined for a preset with nothing to play.
 */
export const instrumentFromPreset = (
  zones: readonly PresetZone[],
): PresetInstrument | undefined => {
  if (zones.length === 0) return undefined;
  const recordings = new Map<string, RecordingToCopy>();
  const keyZones = zones.map((zone): KeyZone => {
    const { sampleRate } = zone.sample;
    const key = `${zone.start}-${zone.end}-${sampleRate}`;
    const recording = recordings.get(key) ?? {
      file: `${recordings.size}.wav`,
      start: zone.start,
      end: zone.end,
      sampleRate,
    };
    recordings.set(key, recording);
    const secondsIn = (frame: number) => (frame - zone.start) / sampleRate;
    return {
      file: recording.file,
      lowKey: zone.lowKey,
      highKey: zone.highKey,
      lowVelocity: zone.lowVelocity,
      highVelocity: zone.highVelocity,
      rootKey: zone.rootKey,
      centsPerKey: zone.centsPerKey,
      cents: zone.cents,
      gain: zone.gain,
      pan: zone.pan,
      attackSeconds: zone.attackSeconds,
      decaySeconds: zone.decaySeconds,
      sustainLevel: zone.sustainLevel,
      ...(zone.loop === undefined
        ? {}
        : { loop: { start: secondsIn(zone.loop.start), end: secondsIn(zone.loop.end) } }),
    };
  });
  return {
    instrument: {
      zones: keyZones,
      releaseSeconds: releaseWithin(Math.max(...zones.map((zone) => zone.releaseSeconds))),
    },
    recordings: [...recordings.values()],
  };
};

/** How many bytes the preset's recordings take in the SoundFont. */
export const presetBytes = ({ recordings }: PresetInstrument): number =>
  recordings.reduce(
    (sum, recording) => sum + (recording.end - recording.start) * BYTES_PER_FRAME,
    0,
  );
