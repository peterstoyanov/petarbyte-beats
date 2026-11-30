import { describe, expect, it } from '@jest/globals';

import type { Note } from '@/domain/song/types';
import { ROLL_ROW_HEIGHT } from '@/features/studio/roll/rollLayout';
import { centreOffset } from '@/features/studio/roll/useCenterRoll';

// 61 rows, from C7 (96) down to C2 (36).
const RANGE = { lowest: 36, highest: 96 };
const VIEW = 10 * ROLL_ROW_HEIGHT;
const note = (midi: number): Note => ({ step: 0, length: 1, midi, velocity: 0.8 });

describe('centreOffset', () => {
  it("puts the middle of the channel's notes in the middle of the view", () => {
    // C4 and E4 centre on D4 (62), the 35th row from the top.
    const offset = centreOffset({
      notes: [note(60), note(64)],
      range: RANGE,
      isBass: false,
      viewHeight: VIEW,
    });
    expect(offset).toBe(34 * ROLL_ROW_HEIGHT + ROLL_ROW_HEIGHT / 2 - VIEW / 2);
  });

  it('centres an empty roll on E4, or on D2 for a bass', () => {
    const empty = { notes: [], range: RANGE, viewHeight: VIEW };
    expect(centreOffset({ ...empty, isBass: false })).toBe(
      32 * ROLL_ROW_HEIGHT + ROLL_ROW_HEIGHT / 2 - VIEW / 2,
    );
    // D2 is near the bottom, so the view stops at the last row.
    expect(centreOffset({ ...empty, isBass: true })).toBe(61 * ROLL_ROW_HEIGHT - VIEW);
  });

  it('never scrolls above the top row', () => {
    expect(centreOffset({ notes: [note(96)], range: RANGE, isBass: false, viewHeight: VIEW })).toBe(
      0,
    );
  });

  it('stays at the top when the view is taller than the roll', () => {
    expect(
      centreOffset({
        notes: [note(60)],
        range: { lowest: 58, highest: 62 },
        isBass: false,
        viewHeight: VIEW,
      }),
    ).toBe(0);
  });
});
