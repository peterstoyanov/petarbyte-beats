import { describe, expect, it } from '@jest/globals';

import { findTheme, THEMES } from '@/domain/classics/classics';
import { readMelody } from '@/domain/classics/melody';
import type { KeySignature } from '@/domain/classics/themes';
import { GLYPHS } from '@/domain/notation/glyphs';
import { beamGroups, clefFor, layOutStaff } from '@/domain/notation/staffLayout';

const C_MAJOR: KeySignature = { fifths: 0, mode: 'major' };

type LayOutOptions = {
  readonly time?: readonly [number, number];
  readonly key?: KeySignature;
  readonly pickup?: string;
};

const layOut = (notes: string, { time = [4, 4], key = C_MAJOR, pickup = '' }: LayOutOptions = {}) =>
  layOutStaff({
    melody: readMelody({ notes, time, ...(pickup === '' ? {} : { pickup }) }),
    time,
    key,
    pickupTicks: pickup === '' ? 0 : 48,
  });

describe('layOutStaff', () => {
  it('puts E4 on the bottom line of the treble staff and F5 on the top one', () => {
    const { notes, clef } = layOut('E4/2 F5/2');
    expect(clef.glyph).toBe(GLYPHS.trebleClef);
    expect(notes.map((note) => note.head.y)).toEqual([4, 0]);
  });

  it('writes a low theme on the bass staff, and a very low one an octave up', () => {
    const bass = layOut('G2/2 A3/2');
    expect(bass.clef.glyph).toBe(GLYPHS.bassClef);
    expect(bass.notes.map((note) => note.head.y)).toEqual([4, 0]);
    const lowest = layOut('G1/2 A2/2');
    expect(lowest.clef.glyph).toBe(GLYPHS.bassClefOctaveDown);
    expect(lowest.notes.map((note) => note.head.y)).toEqual([4, 0]);
  });

  it('writes the key signature and the time signature', () => {
    const { keySignature, timeSignature } = layOut('Bb4/1', { key: { fifths: -2, mode: 'major' } });
    expect(keySignature.map((glyph) => [glyph.glyph, glyph.y])).toEqual([
      [GLYPHS.flat, 2],
      [GLYPHS.flat, 0.5],
    ]);
    expect(timeSignature.map((glyph) => glyph.glyph)).toEqual([
      GLYPHS.timeSignatureDigits[4],
      GLYPHS.timeSignatureDigits[4],
    ]);
    const twelveEight = layOut('C5/1.', { time: [12, 8] });
    expect(twelveEight.timeSignature).toHaveLength(3);
  });

  it('writes an accidental only where the key and the bar do not give it', () => {
    const { notes } = layOut('F#4/4 F#4/4 F4/4 F4/4 | F4/4 Bb4/4 B4/4 r/4', {
      key: { fifths: 1, mode: 'major' },
    });
    expect(notes.map((note) => note.accidental?.glyph)).toEqual([
      undefined,
      undefined,
      GLYPHS.natural,
      undefined,
      GLYPHS.natural,
      GLYPHS.flat,
      GLYPHS.natural,
      undefined,
    ]);
  });

  it('does not repeat an accidental on a note tied over the bar line', () => {
    const { notes, ties } = layOut('r/2 C#5/2~ | C#5/2 r/2');
    expect(notes[2]?.accidental).toBeUndefined();
    // The stem of C#5 points down, so the tie curves over the heads.
    expect(ties).toHaveLength(1);
    expect(ties[0]?.isAbove).toBe(true);
  });

  it('draws heads, stems, flags, dots, rests and ledger lines', () => {
    const { notes } = layOut('C4/8. r/16 A5/4 r/2 | C6/1');
    const [low, rest, high, half, whole] = notes;
    expect(low?.head.glyph).toBe(GLYPHS.noteheadBlack);
    expect(low?.flag?.glyph).toBe(GLYPHS.flag8thUp);
    expect(low?.dots).toHaveLength(1);
    expect(low?.ledgerLines).toHaveLength(1);
    expect(rest?.head.glyph).toBe(GLYPHS.rest16th);
    expect(high?.stem?.y2).toBeGreaterThan(high?.stem?.y1 ?? 0);
    expect(half?.head.glyph).toBe(GLYPHS.restHalf);
    expect(whole?.head.glyph).toBe(GLYPHS.noteheadWhole);
    expect(whole?.stem).toBeUndefined();
    expect(whole?.ledgerLines).toHaveLength(2);
  });

  it('beams the eighths of a beat together, with a second beam for sixteenths', () => {
    const { beams, notes } = layOut('C5/8 D5/16 E5/16 F5/8. G5/16 A5/4 B4/8 r/8 | C5/1');
    // A primary beam for each group, a second one for the two sixteenths, and a stub for the last.
    expect(beams).toHaveLength(4);
    expect(notes[0]?.flag).toBeUndefined();
    expect(notes[6]?.flag?.glyph).toBe(GLYPHS.flag8thDown);
  });

  it('draws a bar line after every bar and a final one at the end', () => {
    const { barLines, width } = layOut('G4/4 | C5/1 | C5/2.', { pickup: '4' });
    expect(barLines.map((line) => line.isFinal)).toEqual([false, false, true]);
    expect(width).toBeGreaterThan(barLines.at(-1)?.x ?? 0);
  });

  it('lays out every theme with room above and below for what reaches off the staff', () => {
    for (const theme of THEMES) {
      const layout = layOutStaff({ ...theme, pickupTicks: theme.pickupTicks });
      expect(layout.notes).toHaveLength(theme.melody.length);
      expect(layout.top).toBeLessThan(0);
      expect(layout.bottom).toBeGreaterThan(4);
    }
  });
});

describe('clefFor and beamGroups', () => {
  it('chooses the clef by where the notes lie', () => {
    expect(clefFor(readMelody({ notes: 'C4/1', time: [4, 4] }))).toBe('treble');
    expect(clefFor(readMelody({ notes: 'r/1', time: [4, 4] }))).toBe('treble');
  });

  it('groups by the dotted beat in six-eight', () => {
    const theme = findTheme('beethoven-6-shepherds');
    if (theme === undefined) throw new Error('No shepherds.');
    const melody = readMelody({ notes: 'C5/8 D5/8 E5/8 F5/8 G5/8 A5/8', time: [6, 8] });
    expect(beamGroups(melody, [6, 8], 0)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
  });
});
