import { describe, expect, it } from '@jest/globals';

import { chordNotes, isInKey, snapToKey, type ChordShape } from '@/domain/music/chords';
import { parseKey } from '@/domain/music/scales';

const C_MAJOR = parseKey('C major');
const A_MINOR_PENTATONIC = parseKey('A pentatonic minor');
const C4 = 60;

describe('isInKey', () => {
  it('tells the notes of the key from the others', () => {
    expect(isInKey(C4, C_MAJOR)).toBe(true);
    expect(isInKey(C4 + 1, C_MAJOR)).toBe(false);
  });

  it('takes every note as in key when the song has no key', () => {
    expect(isInKey(C4 + 1, undefined)).toBe(true);
  });
});

describe('snapToKey', () => {
  it('moves a note outside the key to the nearest one in it, the lower one first', () => {
    // C# is a semitone from both C and D.
    expect(snapToKey(C4 + 1, C_MAJOR)).toBe(C4);
    // B in A minor pentatonic (A C D E G) is nearer C than A.
    expect(snapToKey(71, A_MINOR_PENTATONIC)).toBe(72);
  });

  it('leaves a note in the key, or any note without a key, where it is', () => {
    expect(snapToKey(C4 + 2, C_MAJOR)).toBe(C4 + 2);
    expect(snapToKey(C4 + 1, undefined)).toBe(C4 + 1);
  });
});

describe('chordNotes', () => {
  const chord = (shape: ChordShape, root = C4, key = C_MAJOR) =>
    chordNotes({ shape, root, key, snapsToKey: false });

  it('draws a single note', () => {
    expect(chord('note')).toEqual([C4]);
  });

  it('builds triads and seventh chords from the key', () => {
    expect(chord('scale')).toEqual([60, 64, 67]);
    // On D in C major the chord is D minor; its seventh is C, an octave up.
    expect(chord('scale', 62)).toEqual([62, 65, 69]);
    expect(chord('scale7', 62)).toEqual([62, 65, 69, 72]);
    // On B the thirds run past the octave of the scale.
    expect(chord('scale', 71)).toEqual([71, 74, 77]);
  });

  it('builds a chord in key from the major or minor scale when the key has too few notes', () => {
    // A minor pentatonic has no thirds to stack, so A minor gives them.
    expect(chord('scale', 57, A_MINOR_PENTATONIC)).toEqual([57, 60, 64]);
    // C major pentatonic falls back to C major, so the chord on C is C major.
    expect(chord('scale', C4, parseKey('C pentatonic major'))).toEqual([60, 64, 67]);
  });

  it('uses C major for a chord in key when the song has no key', () => {
    expect(chordNotes({ shape: 'scale', root: 62, key: undefined, snapsToKey: false })).toEqual([
      62, 65, 69,
    ]);
  });

  it('snaps a root outside the key only when snapping is on, as in the web studio', () => {
    expect(chordNotes({ shape: 'scale', root: 61, key: C_MAJOR, snapsToKey: true })).toEqual([
      60, 64, 67,
    ]);
    // Without snapping, C# is taken as the first degree.
    expect(chordNotes({ shape: 'scale', root: 61, key: C_MAJOR, snapsToKey: false })).toEqual([
      61, 65, 68,
    ]);
  });

  it('stacks the fixed shapes on the root, whatever the key', () => {
    expect(chord('major', 61)).toEqual([61, 65, 68]);
    expect(chord('min7')).toEqual([60, 63, 67, 70]);
    expect(chord('power')).toEqual([60, 67, 72]);
    expect(chord('octave')).toEqual([60, 72]);
  });
});
