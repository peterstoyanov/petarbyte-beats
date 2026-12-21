import { describe, expect, it } from '@jest/globals';

import { keyAt, keysFor, layOutKeyboard, shiftKeys } from '@/domain/play/keyboard';

const C4 = 60;
const PIANO = { lowest: 21, highest: 108 };

describe('the play screen keyboard', () => {
  const layout = layOutKeyboard({ lowest: C4, whiteCount: 7, width: 700, height: 200 });

  it('lays out the white keys side by side and the black ones between them', () => {
    const whites = layout.keys.filter((key) => !key.isBlack);
    const blacks = layout.keys.filter((key) => key.isBlack);
    expect(whites.map((key) => key.midi)).toEqual([60, 62, 64, 65, 67, 69, 71]);
    expect(whites.map((key) => key.x)).toEqual([0, 100, 200, 300, 400, 500, 600]);
    expect(blacks.map((key) => key.midi)).toEqual([61, 63, 66, 68, 70]);
    expect(blacks[0]).toMatchObject({ x: 69, width: 62, height: 120 });
  });

  it('leaves out a black key past the last white one', () => {
    const fromE = layOutKeyboard({ lowest: 64, whiteCount: 2, width: 200, height: 100 });
    expect(fromE.keys.map((key) => key.midi)).toEqual([64, 65]);
  });

  it('finds the key under a finger, the black one where it lies over a white', () => {
    expect(keyAt(layout, 50, 190)).toBe(60);
    expect(keyAt(layout, 95, 50)).toBe(61);
    expect(keyAt(layout, 95, 150)).toBe(60);
    expect(keyAt(layout, 650, 10)).toBe(71);
  });

  it('finds no key off the keyboard', () => {
    expect(keyAt(layout, -1, 10)).toBeUndefined();
    expect(keyAt(layout, 700, 10)).toBeUndefined();
    expect(keyAt(layout, 10, 200)).toBeUndefined();
  });

  it('moves an octave at a time, and no further than the instrument plays', () => {
    expect(shiftKeys(C4, 1, 7, PIANO)).toBe(72);
    expect(shiftKeys(C4, -1, 7, PIANO)).toBe(48);
    // The violins go no lower than G3, nor higher than G6: seven white keys up to it start on A5.
    const violins = { lowest: 55, highest: 91 };
    expect(shiftKeys(C4, -1, 7, violins)).toBe(55);
    expect(shiftKeys(C4, 3, 7, violins)).toBe(81);
  });

  it('starts a range narrower than the keys at its lowest note', () => {
    expect(shiftKeys(C4, 1, 14, { lowest: 60, highest: 72 })).toBe(60);
  });

  it('starts an instrument on the C nearest its middle', () => {
    expect(keysFor(PIANO, 7)).toBe(60);
    expect(keysFor(PIANO, 14)).toBe(48);
    expect(keysFor({ lowest: 28, highest: 60 }, 7)).toBe(36);
  });
});
