import { describe, expect, it } from '@jest/globals';

import {
  HOT_HOLD_MS,
  isHotAt,
  meterReading,
  SILENT_READING,
} from '@/features/studio/mixer/meterReading';

const FRAME_60 = 1000 / 60;
const read = (peak: number, shown = SILENT_READING, elapsedMs = FRAME_60, now = 1000) =>
  meterReading({ peak, shown, now, elapsedMs });

describe('meterReading', () => {
  it('shows a full-scale sample as full, 48 dB down as empty, and half way at -24 dB', () => {
    expect(read(1).fraction).toBe(1);
    expect(read(10 ** (-48 / 20)).fraction).toBe(0);
    expect(read(10 ** (-24 / 20)).fraction).toBeCloseTo(0.5);
    expect(read(0)).toEqual(SILENT_READING);
  });

  it('falls back at the same speed whatever the frame rate', () => {
    const shown = { fraction: 0.8, hotUntil: 0 };
    expect(read(0, shown).fraction).toBeCloseTo(0.72);
    const twoFramesAt120 = read(0, read(0, shown, FRAME_60 / 2), FRAME_60 / 2);
    expect(twoFramesAt120.fraction).toBeCloseTo(0.72);
  });

  it('settles at empty, so a silent channel stops moving', () => {
    expect(read(0, { fraction: 0.004, hotUntil: 0 }).fraction).toBe(0);
  });

  it('stays red for a moment after a clip', () => {
    const clipped = read(1, SILENT_READING, FRAME_60, 1000);
    expect(isHotAt(clipped, 1000 + HOT_HOLD_MS - 1)).toBe(true);
    const later = read(0.1, clipped, FRAME_60, 1100);
    expect(isHotAt(later, 1100)).toBe(true);
    expect(isHotAt(later, 1000 + HOT_HOLD_MS)).toBe(false);
    expect(isHotAt(read(10 ** (-6 / 20)), 1000)).toBe(false);
  });
});
