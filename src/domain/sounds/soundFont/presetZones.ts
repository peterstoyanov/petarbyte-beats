import type {
  Generator,
  GeneratorZone,
  SoundFont,
  SoundFontPreset,
  SoundFontSample,
} from './readSoundFont';

/**
 * A recording of a preset as it plays: the keys and loudness it answers, how it is tuned, the part
 * of it that loops while a key is held, and its envelope. Places are in frames from the start of
 * the SoundFont's sample data.
 */
export type PresetZone = {
  readonly sample: SoundFontSample;
  readonly lowKey: number;
  readonly highKey: number;
  readonly lowVelocity: number;
  readonly highVelocity: number;
  /** The key the recording plays at its own pitch. */
  readonly rootKey: number;
  /** How far one key moves the pitch: 100 as on a piano, 0 for a drum heard the same on each. */
  readonly centsPerKey: number;
  readonly cents: number;
  readonly start: number;
  readonly end: number;
  readonly loop?: { readonly start: number; readonly end: number };
  readonly gain: number;
  /** From -1, all left, to 1, all right. */
  readonly pan: number;
  readonly attackSeconds: number;
  readonly decaySeconds: number;
  /** The level a held note settles at, from 0 to 1. */
  readonly sustainLevel: number;
  readonly releaseSeconds: number;
};

/** The SoundFont 2.04 generators the app plays by, by their operator number. */
const GENERATOR = {
  startOffset: 0,
  endOffset: 1,
  loopStartOffset: 2,
  loopEndOffset: 3,
  startCoarseOffset: 4,
  endCoarseOffset: 12,
  pan: 17,
  attack: 34,
  decay: 36,
  sustain: 37,
  release: 38,
  instrument: 41,
  keyRange: 43,
  velocityRange: 44,
  loopStartCoarseOffset: 45,
  attenuation: 48,
  loopEndCoarseOffset: 50,
  coarseTune: 51,
  fineTune: 52,
  sampleId: 53,
  sampleModes: 54,
  scaleTuning: 56,
  rootKey: 58,
} as const;

/** The generators a preset may shift, added to the instrument's own; the rest are the instrument's. */
const ADDED_BY_PRESET: ReadonlySet<number> = new Set([
  GENERATOR.pan,
  GENERATOR.attack,
  GENERATOR.decay,
  GENERATOR.sustain,
  GENERATOR.release,
  GENERATOR.attenuation,
  GENERATOR.coarseTune,
  GENERATOR.fineTune,
  GENERATOR.scaleTuning,
]);

/** The value of each generator a zone leaves out, from the specification. */
const DEFAULTS: ReadonlyMap<number, number> = new Map([
  [GENERATOR.attack, -12000],
  [GENERATOR.decay, -12000],
  [GENERATOR.release, -12000],
  [GENERATOR.scaleTuning, 100],
  [GENERATOR.rootKey, -1],
]);

const FULL_RANGE = { low: 0, high: 127 } as const;
const FRAMES_PER_COARSE_OFFSET = 32768;
/** The sample modes that loop: 1 loops on, 3 loops until the key is let go. */
const LOOPING_MODES: ReadonlySet<number> = new Set([1, 3]);
/** A loop shorter than this is a mistake in the file, and would buzz. */
const SHORTEST_LOOP_FRAMES = 8;
const TIMECENTS_PER_OCTAVE = 1200;
const SHORTEST_ENVELOPE_SECONDS = 0.001;
const LONGEST_ENVELOPE_SECONDS = 20;
/**
 * Attenuation is in centibels, but the players people know apply only 0.4 of it, as the old E-mu
 * cards did, and SoundFonts are made to sound right in them. FluidSynth does the same.
 */
const ATTENUATION_SHARE = 0.4;
const CENTIBELS_PER_DECIBEL = 10;
const PAN_FULL_SCALE = 500;

type Settings = ReadonlyMap<number, Generator>;

/**
 * The zones of a preset, each a recording ready to play: the preset's settings laid over those of
 * its instruments, as the SoundFont 2.04 specification lays them. A zone whose recording is not in
 * the file is left out.
 */
export const presetZones = (font: SoundFont, preset: SoundFontPreset): PresetZone[] => {
  const { global: presetGlobal, zones } = splitGlobal(preset.zones, GENERATOR.instrument);
  return zones.flatMap((presetZone) => {
    const presetSettings = layered(presetGlobal, presetZone);
    const instrument = font.instruments[presetSettings.get(GENERATOR.instrument)?.amount ?? -1];
    if (instrument === undefined) return [];
    const { global: instrumentGlobal, zones: instrumentZones } = splitGlobal(
      instrument.zones,
      GENERATOR.sampleId,
    );
    return instrumentZones.flatMap((instrumentZone) => {
      const settings = layered(instrumentGlobal, instrumentZone);
      const sample = font.samples[settings.get(GENERATOR.sampleId)?.amount ?? -1];
      if (sample === undefined || sample.sampleRate === 0 || sample.end <= sample.start) return [];
      return zoneOf(sample, settings, presetSettings) ?? [];
    });
  });
};

/**
 * A zone list's global zone, whose settings hold for the zones after it, and those zones. The
 * first zone is global when it does not end on the generator the others end on.
 */
const splitGlobal = (
  zones: readonly GeneratorZone[],
  lastOperator: number,
): { readonly global: GeneratorZone; readonly zones: readonly GeneratorZone[] } => {
  const [first, ...rest] = zones;
  if (first === undefined) return { global: [], zones: [] };
  const endsOn = (zone: GeneratorZone) => zone.at(-1)?.operator === lastOperator;
  return endsOn(first)
    ? { global: [], zones: zones.filter(endsOn) }
    : { global: first, zones: rest.filter(endsOn) };
};

/** A zone's settings over its list's global ones: each of its own wins. */
const layered = (global: GeneratorZone, zone: GeneratorZone): Settings =>
  new Map([...global, ...zone].map((generator) => [generator.operator, generator]));

const zoneOf = (
  sample: SoundFontSample,
  settings: Settings,
  presetSettings: Settings,
): PresetZone | undefined => {
  const amount = (operator: number) =>
    (settings.get(operator)?.amount ?? DEFAULTS.get(operator) ?? 0) +
    (ADDED_BY_PRESET.has(operator) ? (presetSettings.get(operator)?.amount ?? 0) : 0);
  const keys = overlap(
    rangeOf(settings, GENERATOR.keyRange),
    rangeOf(presetSettings, GENERATOR.keyRange),
  );
  const velocities = overlap(
    rangeOf(settings, GENERATOR.velocityRange),
    rangeOf(presetSettings, GENERATOR.velocityRange),
  );
  if (keys === undefined || velocities === undefined) return undefined;

  const offset = (fine: number, coarse: number) =>
    amount(fine) + amount(coarse) * FRAMES_PER_COARSE_OFFSET;
  const within = (frame: number) => Math.min(sample.end, Math.max(sample.start, frame));
  const start = within(sample.start + offset(GENERATOR.startOffset, GENERATOR.startCoarseOffset));
  const end = within(sample.end + offset(GENERATOR.endOffset, GENERATOR.endCoarseOffset));
  if (end <= start) return undefined;
  const loopStart = within(
    sample.loopStart + offset(GENERATOR.loopStartOffset, GENERATOR.loopStartCoarseOffset),
  );
  const loopEnd = within(
    sample.loopEnd + offset(GENERATOR.loopEndOffset, GENERATOR.loopEndCoarseOffset),
  );
  const loops =
    LOOPING_MODES.has(amount(GENERATOR.sampleModes)) &&
    loopStart >= start &&
    loopEnd <= end &&
    loopEnd - loopStart >= SHORTEST_LOOP_FRAMES;
  const ownRootKey = amount(GENERATOR.rootKey);

  return {
    sample,
    lowKey: keys.low,
    highKey: keys.high,
    lowVelocity: velocities.low,
    highVelocity: velocities.high,
    rootKey: ownRootKey >= 0 ? ownRootKey : sample.originalPitch,
    centsPerKey: amount(GENERATOR.scaleTuning),
    cents: amount(GENERATOR.coarseTune) * 100 + amount(GENERATOR.fineTune) + sample.pitchCorrection,
    start,
    end,
    ...(loops ? { loop: { start: loopStart, end: loopEnd } } : {}),
    gain: decibelsToGain(
      -(Math.max(0, amount(GENERATOR.attenuation)) * ATTENUATION_SHARE) / CENTIBELS_PER_DECIBEL,
    ),
    pan: Math.min(1, Math.max(-1, amount(GENERATOR.pan) / PAN_FULL_SCALE)),
    attackSeconds: secondsOf(amount(GENERATOR.attack)),
    decaySeconds: secondsOf(amount(GENERATOR.decay)),
    sustainLevel: decibelsToGain(-Math.max(0, amount(GENERATOR.sustain)) / CENTIBELS_PER_DECIBEL),
    releaseSeconds: secondsOf(amount(GENERATOR.release)),
  };
};

type Range = { readonly low: number; readonly high: number };

const rangeOf = (settings: Settings, operator: number): Range => {
  const generator = settings.get(operator);
  return generator === undefined ? FULL_RANGE : { low: generator.low, high: generator.high };
};

/** The keys or velocities both ranges hold, or undefined if they hold none in common. */
const overlap = (a: Range, b: Range): Range | undefined => {
  const low = Math.max(a.low, b.low);
  const high = Math.min(a.high, b.high);
  return low <= high ? { low, high } : undefined;
};

/** A time in timecents, as SoundFont envelopes give them, in seconds. */
const secondsOf = (timecents: number): number =>
  Math.min(
    LONGEST_ENVELOPE_SECONDS,
    Math.max(SHORTEST_ENVELOPE_SECONDS, 2 ** (timecents / TIMECENTS_PER_OCTAVE)),
  );

const decibelsToGain = (decibels: number): number => 10 ** (decibels / 20);
