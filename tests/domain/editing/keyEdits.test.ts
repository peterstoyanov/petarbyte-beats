import { describe, expect, it } from '@jest/globals';

import { setKey } from '@/domain/editing/keyEdits';

import { songFrom } from './songFrom';

const SONG = songFrom('var song = new Song(key: "A minor");');

describe('setKey', () => {
  it('writes the key as the web studio does, with sharps', () => {
    expect(setKey(SONG, 6, 'dorian').key).toBe('F# dorian');
    expect(setKey(SONG, 0, 'harmonic minor').key).toBe('C harmonic minor');
  });

  it('gives back the same song for the same key', () => {
    expect(setKey(SONG, 9, 'minor')).toBe(SONG);
  });
});
