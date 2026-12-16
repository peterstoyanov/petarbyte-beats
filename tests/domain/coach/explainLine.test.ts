import { describe, expect, it } from '@jest/globals';

import { plainTextOf } from '@/domain/coach/coachText';
import { explainLine } from '@/domain/coach/explainLine';

const explained = (line: string): string => plainTextOf(explainLine(line));

describe('explainLine', () => {
  it('says that a recording plays in place of the drum, here and not on the web', () => {
    expect(explained('low.Recording = "low-1";')).toMatch(
      /recorded on this phone.*web studio plays the drum/,
    );
  });

  it('shows the line, then what it does', () => {
    expect(explainLine('  kick.Volume = 0.8;')).toEqual([
      { code: 'kick.Volume = 0.8;' },
      'This sets the **property** Volume of kick to `0.8`. Volume goes from 0 to 1.',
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

  it('keeps what was typed as it is, and reads nothing inherited as a setting', () => {
    expect(explained('kick.Volume = 0.**8**;')).toContain('to 0.**8**.');
    expect(explained('kick.constructor = 1;')).toBe(
      'kick.constructor = 1;\nThis sets the property constructor of kick to 1.',
    );
    expect(explained('kick.Volume == 1;')).toContain('A line I do not recognise');
  });

  it('names no chord for one note, or for notes it cannot read', () => {
    expect(explained('keys.Play(0, 4, "C4");')).toContain('plays C4, starting');
    expect(explained('keys.Play(0, 4, "C4 H9");')).toContain('plays C4 H9, starting');
  });

  it('names two notes an octave apart', () => {
    expect(explained('keys.Play(0, 4, "C4 C5");')).toContain('C4 C5 (an octave of C)');
  });

  it.each([
    ['', 'An empty line'],
    ['// the hook', 'A comment'],
    [
      'var song = new Song(bpm: 90); // slow',
      'This makes the song object with named arguments: bpm: 90.',
    ],
    ['var keys = song.Instrument(Instruments.ElectricPiano);', 'Electric Piano'],
    ['var hook = song.Pattern(bars: 4);', 'called hook, 4 bars long'],
    ['hook.Hits(kick, "x...|x...");', 'In pattern hook, drum kick plays'],
    ['song.Arrange(intro, hook);', 'The arrangement'],
    ['song.Play();', 'This starts the song'],
    ['banana();', 'A line I do not recognise'],
    [
      'var kick = song.Drum(Drums.Kick808);',
      'playing 808 Kick. Its hits are written in the patterns below.',
    ],
    ['var odd = song.Drum(Drums.Theremin, "x...");', 'a new drum channel playing Theremin.'],
    ['var intro = song.Pattern(1);', 'called intro, 1 bar long:'],
    [
      'bass.Play(0, 4, "A1");',
      'A method call: bass plays A1, starting at step 0 (bar 1, beat 1) and held for 4 steps.',
    ],
  ])('explains "%s"', (line, words) => {
    expect(explained(line)).toContain(words);
  });
});
