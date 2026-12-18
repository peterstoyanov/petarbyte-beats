import { describe, expect, it } from '@jest/globals';

import { CODE_LANGUAGES } from '@/domain/languages/codeLanguages';
import { fromCSharp, toCSharp } from '@/domain/languages/translateCode';
import { OVERTURE_BEAT, OVERTURE_BEAT_CODE, readBeat } from '@/features/start/overtureBeat';

const stepsOf = (text: string) => [...text].map((symbol) => ({ X: 2, x: 1 })[symbol] ?? 0);

describe('the beat the app opens on', () => {
  it('is what the studio reads from its code: a kick, a clap and a hat over one bar', () => {
    expect(OVERTURE_BEAT).toEqual({
      bpm: 96,
      lanes: [
        { name: 'kick', steps: stepsOf('X.....x...X.....') },
        { name: 'clap', steps: stepsOf('....X.......X...') },
        { name: 'hat', steps: stepsOf('x.x.x.x.x.x.xxx.') },
      ],
    });
  });

  it('plays the same written in every language the first screen names', () => {
    for (const language of CODE_LANGUAGES) {
      const written = fromCSharp(OVERTURE_BEAT_CODE, language);
      expect(readBeat(toCSharp(written, language))).toEqual(OVERTURE_BEAT);
    }
  });

  it('refuses code the studio cannot read, rather than draw a beat that is not there', () => {
    expect(() => readBeat('var song = new Song(bpm: 96);\nvar kick = song.Drum(')).toThrow(
      /does not read/,
    );
  });
});
