import { describe, expect, it } from '@jest/globals';

import { beatDetails, beatKeyIn, beatName } from '@/features/beatmaker/beatName';

describe('beatName', () => {
  it('calls a beat after the composed song it is, with its genre', () => {
    expect(beatName({ style: 'amapiano', seed: 32 })).toEqual({
      title: 'Sax on the Rooftop',
      genre: 'Amapiano',
    });
  });

  it('calls any other beat by its genre', () => {
    expect(beatName({ style: 'amapiano', seed: 2 })).toEqual({
      title: 'Amapiano',
      genre: undefined,
    });
  });
});

describe('beatDetails', () => {
  it('puts the genre first only when the title names a song', () => {
    const details = ['112 BPM', 'A minor'];
    expect(beatDetails(beatName({ style: 'amapiano', seed: 32 }), details)).toBe(
      'Amapiano · 112 BPM · A minor',
    );
    expect(beatDetails(beatName({ style: 'amapiano', seed: 2 }), details)).toBe(
      '112 BPM · A minor',
    );
  });
});

describe('beatName in other languages', () => {
  it('keeps a song its title but says a genre named in plain words in the language', () => {
    expect(beatName({ style: 'disco', seed: 1 }, 'bg')).toEqual({
      title: 'Mirror Ball Sax',
      genre: 'Фънк и диско',
    });
    expect(beatName({ style: 'disco', seed: 2 }, 'de').title).toBe('Funk und Disco');
  });

  it('keeps the names a scene gives its genre everywhere', () => {
    expect(beatName({ style: 'amapiano', seed: 2 }, 'es').title).toBe('Amapiano');
  });
});

describe('beatKeyIn', () => {
  it('keeps the studio’s key in English and says it in the language otherwise', () => {
    expect(beatKeyIn('Bb major', 'en')).toBe('Bb major');
    expect(beatKeyIn('A minor', 'bg')).toBe('ла минор');
  });
});
