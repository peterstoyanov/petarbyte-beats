import { describe, expect, it } from '@jest/globals';

import {
  bridgesOf,
  chordAt,
  chordSpan,
  chordTones,
  degreeSemitones,
  leadInsOf,
  lowestAbove,
  rootSharing,
  triadQuality,
  voiceChord,
  type Progressions,
} from '@/domain/composer/harmony';

const C = 0;
const MIDDLE = { low: 55, high: 79 } as const;

describe('degreeSemitones', () => {
  it('gives the semitones of a degree above the root, an octave up every seven', () => {
    expect(degreeSemitones('major', 2)).toBe(4);
    expect(degreeSemitones('minor', 2)).toBe(3);
    expect(degreeSemitones('major', 7)).toBe(12);
    expect(degreeSemitones('major', -1)).toBe(-1);
  });
});

describe('chordTones', () => {
  it('stacks thirds of the key on a degree', () => {
    expect(chordTones('major', 4, 'triad')).toEqual([7, 11, 14]);
    expect(chordTones('major', 1, 'seventh')).toEqual([2, 5, 9, 12]);
    expect(chordTones('major', 0, 'ninth')).toEqual([0, 4, 7, 11, 14]);
  });

  it('builds a power chord of the root, the fifth and the octave', () => {
    expect(chordTones('minor', 0, 'power')).toEqual([0, 7, 12]);
  });
});

describe('triadQuality', () => {
  it('tells the triads of a major key apart', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((degree) => triadQuality('major', degree))).toEqual([
      'major',
      'minor',
      'minor',
      'major',
      'major',
      'minor',
      'diminished',
    ]);
  });

  it('finds the major fifth and the augmented third of harmonic minor', () => {
    expect(triadQuality('harmonic minor', 4)).toBe('major');
    expect(triadQuality('harmonic minor', 2)).toBe('augmented');
  });
});

describe('chordAt and chordSpan', () => {
  it('shares the steps evenly among the chords', () => {
    expect(chordSpan([0, 5, 3, 4], 64)).toBe(16);
    expect(chordAt([0, 5, 3, 4], 0, 64)).toBe(0);
    expect(chordAt([0, 5, 3, 4], 17, 64)).toBe(5);
    expect(chordAt([0, 5, 3, 4], 63, 64)).toBe(4);
  });
});

describe('leadInsOf and bridgesOf', () => {
  const plain: Progressions = { verse: [[0]], chorus: [[0]] };

  it("use the scale's own when the genre has none", () => {
    expect(leadInsOf(plain, 'major')[0]).toEqual([3, 4]);
    expect(leadInsOf(plain, 'harmonic minor')[0]).toEqual([5, 4]);
    expect(bridgesOf(plain, 'minor')[0]).toEqual([3, 5, 2, 6]);
  });

  it("use the genre's own when it has them", () => {
    const own: Progressions = { ...plain, pre: [[1, 4]], bridge: [[5, 5]] };

    expect(leadInsOf(own, 'major')).toEqual([[1, 4]]);
    expect(bridgesOf(own, 'major')).toEqual([[5, 5]]);
  });
});

describe('rootSharing', () => {
  it("keeps a key's root in its own scale", () => {
    expect(rootSharing('minor', { root: 9, scale: 'minor' })).toBe(9);
    expect(rootSharing('major', { root: 4, scale: 'major' })).toBe(4);
  });

  it('finds the root of the same notes in another scale', () => {
    expect(rootSharing('minor', { root: 0, scale: 'major' })).toBe(9);
    expect(rootSharing('major', { root: 9, scale: 'minor' })).toBe(0);
    expect(rootSharing('dorian', { root: 0, scale: 'major' })).toBe(2);
  });

  it('takes the root with the most notes in common when none has them all', () => {
    expect(rootSharing('harmonic minor', { root: 0, scale: 'major' })).toBe(9);
    expect(rootSharing('harmonic minor', { root: 2, scale: 'minor' })).toBe(2);
  });
});

describe('lowestAbove', () => {
  it('finds the lowest note of a pitch class at or above a floor', () => {
    expect(lowestAbove(9, 28)).toBe(33);
    expect(lowestAbove(4, 28)).toBe(28);
  });
});

describe('voiceChord', () => {
  const triad = (degree: number) => chordTones('major', degree, 'triad');

  it('starts near the middle of the register', () => {
    expect(voiceChord(triad(0), C, MIDDLE)).toEqual([64, 67, 72]);
  });

  it('moves each voice as little as it can from the chord before, as a player does', () => {
    const tonic = [60, 64, 67];
    const subdominant = voiceChord(triad(3), C, MIDDLE, tonic);
    const dominant = voiceChord(triad(4), C, MIDDLE, subdominant);

    expect(subdominant).toEqual([60, 65, 69]);
    expect(dominant).toEqual([62, 67, 71]);
  });

  it('keeps every note inside the register', () => {
    let previous: number[] | undefined;
    for (const degree of [0, 5, 3, 4, 1, 4, 0]) {
      previous = voiceChord(chordTones('major', degree, 'seventh'), C, MIDDLE, previous);
      expect(Math.min(...previous)).toBeGreaterThanOrEqual(MIDDLE.low);
      expect(Math.max(...previous)).toBeLessThanOrEqual(MIDDLE.high);
    }
  });

  it('does not drift up or down the keyboard as the chords go round', () => {
    let previous: number[] | undefined;
    const voiced: number[][] = [];
    for (const degree of [0, 3, 4, 0, 0, 3, 4, 0]) {
      previous = voiceChord(triad(degree), C, MIDDLE, previous);
      voiced.push(previous);
    }

    expect(voiced[7]).toEqual(voiced[3]);
  });

  it('keeps a power chord as root, fifth and octave', () => {
    expect(voiceChord(chordTones('major', 4, 'power'), C, MIDDLE, [60, 64, 67])).toEqual([
      55, 62, 67,
    ]);
  });

  it('plays the root position when no inversion fits a narrow register', () => {
    expect(voiceChord(triad(0), C, { low: 60, high: 64 })).toEqual([60, 64, 67]);
  });
});
