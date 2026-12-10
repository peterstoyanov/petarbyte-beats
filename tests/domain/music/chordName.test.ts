import { describe, expect, it } from '@jest/globals';

import { chordName } from '@/domain/music/chordName';

describe('chordName', () => {
  it.each([
    [[57, 60, 64], 'A minor'],
    [[64, 60, 67], 'C major'],
    [[55, 59, 62, 65], 'G dominant 7th'],
    [[48, 55], 'C power chord'],
    [[60, 72], 'an octave of C'],
  ])('names %j as %s', (notes, name) => {
    expect(chordName(notes)).toBe(name);
  });

  it('has no name for notes that make no chord it knows', () => {
    expect(chordName([60, 61, 62])).toBeUndefined();
  });
});
