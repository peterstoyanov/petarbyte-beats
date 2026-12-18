import type { MidiNote } from '@/domain/music/notes';

/**
 * One recording of an instrument of your own and the keys it plays: a whole instrument brought in
 * from a SoundFont has many, a sound brought in from a file has one for every key.
 */
export type KeyZone = {
  /** The recording's file, in the instrument's folder. */
  readonly file: string;
  readonly lowKey: MidiNote;
  readonly highKey: MidiNote;
  /** The loudness it answers, from 0 to 127 as in MIDI. */
  readonly lowVelocity: number;
  readonly highVelocity: number;
  /** The key the recording plays at its own pitch. */
  readonly rootKey: MidiNote;
  /** How far one key moves the pitch: 100 as on a piano, 0 for a drum heard the same on each. */
  readonly centsPerKey: number;
  /** How far the recording is tuned, so it plays in tune at its root key. */
  readonly cents: number;
  /** The part played over and over while the key is held, in seconds into the recording. */
  readonly loop?: { readonly start: number; readonly end: number };
  readonly gain: number;
  /** From -1, all left, to 1, all right. */
  readonly pan: number;
  readonly attackSeconds: number;
  readonly decaySeconds: number;
  /** The level a held note settles at, from 0 to 1. */
  readonly sustainLevel: number;
};

/** An instrument of your own, played from its recordings in place of a built-in one. */
export type YourInstrument = {
  readonly zones: readonly KeyZone[];
  /** How long a note rings after its key is let go, which its channel starts with. */
  readonly releaseSeconds: number;
};

/** What a key played at a loudness is played from. */
export type ZonePlay = {
  readonly zone: KeyZone;
  /** How much faster than recorded: 2 an octave up, 0.5 an octave down. */
  readonly rate: number;
};

const FULL_VELOCITY = 127;
const CENTS_PER_OCTAVE = 1200;
const LOWEST_KEY = 0;
const HIGHEST_KEY = 127;
const SHORTEST_RELEASE_SECONDS = 0.02;
const LONGEST_RELEASE_SECONDS = 4;

/**
 * The recordings a key plays at a loudness from 0 to 1: every zone that answers both, as a
 * SoundFont layers them. A loudness that falls between the zones plays those of its key; a key
 * outside them all plays the nearest, so a note is never lost.
 */
export const zonesFor = (
  instrument: YourInstrument,
  midi: MidiNote,
  velocity: number,
): ZonePlay[] => {
  const loudness = Math.round(Math.min(1, Math.max(0, velocity)) * FULL_VELOCITY);
  const ofKey = instrument.zones.filter((zone) => zone.lowKey <= midi && midi <= zone.highKey);
  const ofLoudness = ofKey.filter(
    (zone) => zone.lowVelocity <= loudness && loudness <= zone.highVelocity,
  );
  const zones =
    ofLoudness.length > 0 ? ofLoudness : ofKey.length > 0 ? ofKey : nearest(instrument, midi);
  return zones.map((zone) => ({ zone, rate: rateOf(zone, midi) }));
};

const nearest = (instrument: YourInstrument, midi: MidiNote): KeyZone[] => {
  const distance = (zone: KeyZone) => Math.max(zone.lowKey - midi, midi - zone.highKey);
  const closest = Math.min(...instrument.zones.map(distance));
  return instrument.zones.filter((zone) => distance(zone) === closest);
};

const rateOf = (zone: KeyZone, midi: MidiNote): number =>
  2 ** (((midi - zone.rootKey) * zone.centsPerKey + zone.cents) / CENTS_PER_OCTAVE);

/** A release kept within what a channel's setting offers. */
export const releaseWithin = (seconds: number): number =>
  Math.min(LONGEST_RELEASE_SECONDS, Math.max(SHORTEST_RELEASE_SECONDS, seconds));

/**
 * One recording played on every key, as a sound brought in from a file: at its own pitch on its
 * root key, the cents it is off taken back so it plays in tune.
 */
export const oneRecordingInstrument = ({
  file,
  rootKey,
  centsOff = 0,
  releaseSeconds,
}: {
  readonly file: string;
  readonly rootKey: MidiNote;
  readonly centsOff?: number;
  readonly releaseSeconds: number;
}): YourInstrument => ({
  zones: [
    {
      file,
      lowKey: LOWEST_KEY,
      highKey: HIGHEST_KEY,
      lowVelocity: 0,
      highVelocity: FULL_VELOCITY,
      rootKey,
      centsPerKey: 100,
      // Not -0, which a kept instrument reads back as 0.
      cents: centsOff === 0 ? 0 : -centsOff,
      gain: 1,
      pan: 0,
      attackSeconds: 0,
      decaySeconds: 0,
      sustainLevel: 1,
    },
  ],
  releaseSeconds: releaseWithin(releaseSeconds),
});

/**
 * An instrument as kept in its folder, from what was read back: undefined for anything that is
 * not one, as a file someone edited, so it is never played half right.
 */
export const parseYourInstrument = (value: unknown): YourInstrument | undefined => {
  if (!isRecord(value) || !Array.isArray(value.zones) || !isFiniteNumber(value.releaseSeconds)) {
    return undefined;
  }
  const zones = value.zones.map(parseZone);
  if (zones.length === 0 || zones.some((zone) => zone === undefined)) return undefined;
  return {
    zones: zones.filter((zone): zone is KeyZone => zone !== undefined),
    releaseSeconds: releaseWithin(value.releaseSeconds),
  };
};

/** A recording's file is a plain name in the instrument's folder, never a path out of it. */
const FILE_NAME = /^[a-z0-9][a-z0-9.-]*\.wav$/;

const parseZone = (value: unknown): KeyZone | undefined => {
  if (!isRecord(value)) return undefined;
  const { file, lowKey, highKey, lowVelocity, highVelocity, rootKey, centsPerKey, cents } = value;
  const { gain, pan, attackSeconds, decaySeconds, sustainLevel } = value;
  if (
    typeof file !== 'string' ||
    !FILE_NAME.test(file) ||
    !isFiniteNumber(lowKey) ||
    !isFiniteNumber(highKey) ||
    !isFiniteNumber(lowVelocity) ||
    !isFiniteNumber(highVelocity) ||
    !isFiniteNumber(rootKey) ||
    !isFiniteNumber(centsPerKey) ||
    !isFiniteNumber(cents) ||
    !isFiniteNumber(gain) ||
    !isFiniteNumber(pan) ||
    !isFiniteNumber(attackSeconds) ||
    !isFiniteNumber(decaySeconds) ||
    !isFiniteNumber(sustainLevel)
  ) {
    return undefined;
  }
  const loop = parseLoop(value.loop);
  if (loop === null) return undefined;
  return {
    file,
    lowKey,
    highKey,
    lowVelocity,
    highVelocity,
    rootKey,
    centsPerKey,
    cents,
    gain,
    pan,
    attackSeconds,
    decaySeconds,
    sustainLevel,
    ...(loop === undefined ? {} : { loop }),
  };
};

/** The loop, undefined when there is none, and null when it is there but no loop. */
const parseLoop = (value: unknown): KeyZone['loop'] | null => {
  if (value === undefined) return undefined;
  if (!isRecord(value) || !isFiniteNumber(value.start) || !isFiniteNumber(value.end)) return null;
  return value.end > value.start ? { start: value.start, end: value.end } : null;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
