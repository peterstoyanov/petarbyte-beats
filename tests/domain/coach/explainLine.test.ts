import { describe, expect, it } from '@jest/globals';

import { plainTextOf } from '@/domain/coach/coachText';
import { explainLine } from '@/domain/coach/explainLine';

const explained = (line: string): string => plainTextOf(explainLine(line));

describe('explainLine', () => {
  it('shows the line, then what it does', () => {
    expect(explainLine('  kick.Volume = 0.8;')).toEqual([
      { code: 'kick.Volume = 0.8;' },
      'This sets the **property** Volume of kick to 0.8. Volume goes from 0 to 1.',
    ]);
  });

  it('counts the steps and hits of a drum string', () => {
    expect(explained('var kick = song.Drum(Drums.Kick909, "x...X...x...x...");')).toContain(
      'A variable called kick holds a new drum channel playing 909 Kick. The string is its pattern: 16 steps, 4 hits (X is a loud one).',
    );
  });

  it('places a note on its bar and beat, and names its chord', () => {
    expect(explained('verse.Play(keys, 20, 8, "A3 C4 E4", velocity: 0.5);')).toContain(
      'A method call: keys plays A3 C4 E4 (A minor) in pattern verse, starting at step 20 (bar 2, beat 2) and held for 8 steps, velocity 0.5.',
    );
  });

  it.each([
    ['', 'An empty line'],
    ['// the hook', 'A comment'],
    ['var song = new Song(bpm: 90);', 'This makes the song object with named arguments: bpm: 90.'],
    ['var keys = song.Instrument(Instruments.ElectricPiano);', 'Electric Piano'],
    ['var hook = song.Pattern(bars: 4);', 'called hook, 4 bars long'],
    ['hook.Hits(kick, "x...|x...");', 'In pattern hook, drum kick plays'],
    ['song.Arrange(intro, hook);', 'The arrangement'],
    ['song.Play();', 'This starts the song'],
    ['banana();', 'A line I do not recognise'],
  ])('explains "%s"', (line, words) => {
    expect(explained(line)).toContain(words);
  });
});
