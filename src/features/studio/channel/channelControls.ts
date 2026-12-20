import type {
  ChannelSetting,
  MasterSetting,
  MixerSetting,
} from '@/domain/editing/channelSettingsEdits';
import { DEFAULT_DRUM_SETTINGS, DEFAULT_MASTER, DEFAULT_MIXER } from '@/domain/song/defaults';
import type { Range } from '@/domain/song/limits';
import { SETTING_RANGES } from '@/domain/song/settingRanges';
import type { Channel } from '@/domain/song/types';
import { INSTRUMENTS, type InstrumentId } from '@/domain/sounds/catalog';

/**
 * Each control's name as the web studio prints it. It is the English label, and the key its name
 * is found by in other languages.
 */
export type ControlLabel =
  | 'Volume'
  | 'Pan'
  | 'Reverb'
  | 'Delay'
  | 'Cutoff'
  | 'Resonance'
  | 'Sidechain'
  | 'Pitch'
  | 'Decay'
  | 'Release'
  | 'Master volume'
  | 'Reverb return'
  | 'Delay return';

/** The words a value is shown with that are not numbers or units. */
export type ValueWords = {
  /** A filter wide open, letting everything through. */
  readonly open: string;
};

const ENGLISH_VALUE_WORDS: ValueWords = { open: 'open' };

/** What a slider needs to know of the number it sets, as a web studio knob. */
export type SliderControl = {
  readonly label: ControlLabel;
  readonly range: Range;
  /** What a double tap sets it back to. */
  readonly defaultValue: number;
  /** Values move in steps of this size. */
  readonly step: number;
  /** The value as the panel shows and a screen reader says it, English unless words are given. */
  readonly format: (value: number, words?: ValueWords) => string;
};

/** One of the channel panel's controls, with the channel setting it sets. */
export type ChannelControl = SliderControl & {
  readonly setting: ChannelSetting;
};

const FINE_STEP = 0.01;
/** The cutoff counts as open from here up, so the filter lets everything through. */
const OPEN_CUTOFF = 0.999;
/** The cutoff's frequency is 120 Hz times 150 to the power of the setting, as in the web studio. */
const CUTOFF_LOWEST_HZ = 120;
const CUTOFF_SPAN = 150;
/** Pan this close to the middle reads as centred. */
const CENTRE = 0.01;
/** A screen reader's nudge moves a fine control by this much of its range, as a web arrow key. */
const NUDGE_FRACTION = 0.05;

/** A number as the web studio prints it: whole, or to two decimals. */
const formatNumber = (value: number): string =>
  Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
const percent = (value: number): string => `${Math.round(value * 100)}%`;
const pan = (value: number): string =>
  Math.abs(value) < CENTRE ? 'C' : `${value < 0 ? 'L' : 'R'}${Math.round(Math.abs(value) * 100)}`;
const cutoff = (value: number, words: ValueWords = ENGLISH_VALUE_WORDS): string =>
  value >= OPEN_CUTOFF ? words.open : `${Math.round(CUTOFF_LOWEST_HZ * CUTOFF_SPAN ** value)} Hz`;
const semitones = (value: number): string => `${value > 0 ? '+' : ''}${value} st`;

const mixerControl = (
  label: ControlLabel,
  setting: MixerSetting,
  format: (value: number) => string,
): ChannelControl => ({
  label,
  setting: { kind: 'mixer', setting },
  range: SETTING_RANGES[setting],
  defaultValue: DEFAULT_MIXER[setting],
  step: FINE_STEP,
  format,
});

/** The mixer's volume and pan of a channel, as the web studio's mixer strip shows them. */
export const VOLUME_CONTROL = mixerControl('Volume', 'volume', percent);
export const PAN_CONTROL = mixerControl('Pan', 'pan', pan);

const MIXER_CONTROLS: readonly ChannelControl[] = [
  VOLUME_CONTROL,
  PAN_CONTROL,
  mixerControl('Reverb', 'reverb', percent),
  mixerControl('Delay', 'delay', percent),
  mixerControl('Cutoff', 'cutoff', cutoff),
  mixerControl('Resonance', 'resonance', percent),
  mixerControl('Sidechain', 'sidechain', percent),
];

/** One of the master's controls, with the setting it sets. */
export type MasterControl = SliderControl & {
  readonly setting: MasterSetting;
};

const masterControl = (label: ControlLabel, setting: MasterSetting): MasterControl => ({
  label,
  setting,
  range: { min: 0, max: 1 },
  defaultValue: DEFAULT_MASTER[setting],
  step: FINE_STEP,
  format: percent,
});

/** The master's volume, and how much of the shared reverb and delay comes back. */
export const MASTER_CONTROLS: readonly MasterControl[] = [
  masterControl('Master volume', 'volume'),
  masterControl('Reverb return', 'reverb'),
  masterControl('Delay return', 'delay'),
];

const DRUM_CONTROLS: readonly ChannelControl[] = [
  {
    label: 'Pitch',
    setting: { kind: 'drum', setting: 'pitch' },
    range: SETTING_RANGES.pitch,
    defaultValue: DEFAULT_DRUM_SETTINGS.pitch,
    step: 1,
    format: semitones,
  },
  {
    label: 'Decay',
    setting: { kind: 'drum', setting: 'decay' },
    range: SETTING_RANGES.decay,
    defaultValue: DEFAULT_DRUM_SETTINGS.decay,
    step: FINE_STEP,
    format: (value) => `${formatNumber(value)}x`,
  },
];

const DRUM_CHANNEL_CONTROLS: readonly ChannelControl[] = [...MIXER_CONTROLS, ...DRUM_CONTROLS];

/** The controls a channel's panel shows: the mixer's, then a drum's pitch and decay or a release. */
export const channelControls = (channel: Channel): readonly ChannelControl[] => {
  if (channel.kind === 'drum') return DRUM_CHANNEL_CONTROLS;
  return instrumentControls(channel.sound);
};

/** Each instrument's controls, made once, so a memoized slider keeps its control from draw to draw. */
const INSTRUMENT_CONTROLS = new Map<InstrumentId, readonly ChannelControl[]>();

const instrumentControls = (sound: InstrumentId): readonly ChannelControl[] => {
  const made = INSTRUMENT_CONTROLS.get(sound);
  if (made !== undefined) return made;
  const controls: readonly ChannelControl[] = [
    ...MIXER_CONTROLS,
    {
      label: 'Release',
      setting: { kind: 'release' },
      range: SETTING_RANGES.releaseSeconds,
      defaultValue: INSTRUMENTS[sound].releaseSeconds,
      step: FINE_STEP,
      format: (value) => `${formatNumber(value)} s`,
    },
  ];
  INSTRUMENT_CONTROLS.set(sound, controls);
  return controls;
};

/** The value a control takes at a point along it, from 0 at the start to 1 at the end. */
export const valueAlong = (fraction: number, { range, step }: SliderControl): number => {
  const along = Math.min(1, Math.max(0, fraction));
  return snap(range.min + along * (range.max - range.min), step, range);
};

/** A value moved by a number of a screen reader's nudges: whole steps, or 5% of the range. */
export const nudged = (value: number, nudges: number, control: SliderControl): number => {
  const { range, step } = control;
  const nudge = step >= 1 ? step : (range.max - range.min) * NUDGE_FRACTION;
  return snap(value + nudges * nudge, step, range);
};

/** How far along its range a value is, from 0 to 1. */
export const fractionOf = (value: number, { range }: SliderControl): number =>
  (value - range.min) / (range.max - range.min);

const snap = (value: number, step: number, { min, max }: Range): number => {
  const stepped = Math.round(value / step) * step;
  // Rounding to the step's decimals keeps 0.1 + 0.2 from showing as 0.30000000000000004.
  const decimals = step >= 1 ? 0 : Math.round(-Math.log10(step));
  return Math.min(max, Math.max(min, Number(stepped.toFixed(decimals))));
};
