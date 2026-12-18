import { describe, expect, it } from '@jest/globals';

import { beatDetails, beatName } from '@/features/beatmaker/beatName';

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
