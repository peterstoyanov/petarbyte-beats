import { describe, expect, it } from '@jest/globals';

import {
  keyName,
  keySignatureAlter,
  signatureLetters,
  spokenKeyName,
} from '@/domain/classics/keySignature';

describe('key signatures', () => {
  it('sharpen and flatten the letters in their order', () => {
    expect(signatureLetters({ fifths: 3, mode: 'major' })).toEqual(['F', 'C', 'G']);
    expect(signatureLetters({ fifths: -2, mode: 'minor' })).toEqual(['B', 'E']);
    expect(signatureLetters({ fifths: 0, mode: 'major' })).toEqual([]);
    expect(keySignatureAlter({ fifths: 2, mode: 'major' }, 'C')).toBe(1);
    expect(keySignatureAlter({ fifths: -1, mode: 'major' }, 'B')).toBe(-1);
    expect(keySignatureAlter({ fifths: -1, mode: 'major' }, 'E')).toBe(0);
  });

  it('name their key as the studio writes it and as people say it', () => {
    expect(keyName({ fifths: -3, mode: 'major' })).toBe('Eb major');
    expect(keyName({ fifths: -3, mode: 'minor' })).toBe('C minor');
    expect(keyName({ fifths: 3, mode: 'minor' })).toBe('F# minor');
    expect(keyName({ fifths: 9, mode: 'major' })).toBe('C major');
    expect(spokenKeyName({ fifths: -3, mode: 'major' })).toBe('E-flat major');
    expect(spokenKeyName({ fifths: 3, mode: 'minor' })).toBe('F-sharp minor');
    expect(spokenKeyName({ fifths: 0, mode: 'minor' })).toBe('A minor');
  });
});
