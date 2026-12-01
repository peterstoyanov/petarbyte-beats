/** The quietest level a meter shows, in dB below full scale; anything quieter reads as empty. */
const FLOOR_DB = -48;
/** From here up a meter shows the channel as about to clip. */
const HOT_DB = -1.5;
/** The web's meter falls to this share of what it showed each frame of a 60 Hz screen. */
const FALL_BACK = 0.9;
const WEB_FRAME_MS = 1000 / 60;
/** A meter this low shows as empty, so a silent channel stops moving. */
const EMPTY = 0.005;
/** How long a meter stays red after a clip, long enough to be seen. */
export const HOT_HOLD_MS = 300;

/** What a meter shows: how full, from 0 to 1, and until when it is red. */
export type MeterReading = {
  readonly fraction: number;
  /** The time, in ms, until which it shows red. */
  readonly hotUntil: number;
};

export const SILENT_READING: MeterReading = { fraction: 0, hotUntil: 0 };

type MeterInput = {
  /** The loudest sample just played. */
  readonly peak: number;
  /** What the meter showed last. */
  readonly shown: MeterReading;
  /** The time now and the time of the last reading, in ms. */
  readonly now: number;
  readonly elapsedMs: number;
};

/**
 * What a meter shows for the loudest sample just played, as the web studio's: 48 dB of range,
 * falling back slowly at the same speed on any screen, and red for a moment after a clip.
 */
export const meterReading = ({ peak, shown, now, elapsedMs }: MeterInput): MeterReading => {
  const db = peak > 0 ? 20 * Math.log10(peak) : -Infinity;
  const level = Math.min(1, Math.max(0, (db - FLOOR_DB) / -FLOOR_DB));
  const fallen = shown.fraction * FALL_BACK ** (elapsedMs / WEB_FRAME_MS);
  const fraction = Math.max(level, fallen);
  return {
    fraction: fraction < EMPTY ? 0 : fraction,
    hotUntil: db > HOT_DB ? now + HOT_HOLD_MS : shown.hotUntil,
  };
};

/** Whether a reading shows red at a time. */
export const isHotAt = (reading: MeterReading, now: number): boolean => now < reading.hotUntil;
