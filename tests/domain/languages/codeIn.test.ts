import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { codeIn, messageIn, parseCodeIn } from '@/domain/languages/codeIn';
import { CODE_LANGUAGES } from '@/domain/languages/codeLanguages';

import { songFrom } from '../editing/songFrom';

const CSHARP = writeSongCode(
  songFrom(
    'var song = new Song();',
    'var kick = song.Drum(Drums.Kick808, "x...x...x...x...");',
    'var lead = song.Instrument(Instruments.Pluck);',
    'lead.Play(0, 2, "C4");',
  ),
);
const parsed = parseSongCode(CSHARP);
if (parsed.status !== 'parsed') throw new Error(parsed.problem.message);
const CODE = { text: CSHARP, lines: parsed.lines };

/** The characters a line's step columns point at. */
const stepsAt = (text: string, lines: typeof CODE.lines) =>
  lines.flatMap((info, index) =>
    info?.kind === 'hits'
      ? [info.stepColumns.map((column) => text.split('\n')[index]?.charAt(column)).join('')]
      : [],
  );

describe('codeIn', () => {
  it('keeps C# as it is', () => {
    expect(codeIn(CODE, 'csharp')).toBe(CODE);
  });

  it("moves each line's steps with the line, in every language", () => {
    for (const language of CODE_LANGUAGES) {
      const shown = codeIn(CODE, language);
      expect(stepsAt(shown.text, shown.lines)).toEqual(['x...x...x...x...']);
    }
  });
});

describe('parseCodeIn', () => {
  it('reads code in every language as the same song, its steps where they are typed', () => {
    for (const language of CODE_LANGUAGES) {
      const shown = codeIn(CODE, language);
      const read = parseCodeIn(shown.text, language);
      if (read.status !== 'parsed') throw new Error(read.problem.message);
      expect(writeSongCode(read.song)).toBe(CSHARP);
      expect(stepsAt(shown.text, read.lines)).toEqual(['x...x...x...x...']);
    }
  });

  it('reads JavaScript and Python laid out as formatters lay them out', () => {
    const javaScript = [
      'const song = new Song({',
      '  bpm: 90,',
      '})',
      'const kick = song.drum(Drums.Kick808, "x...x...x...x...")',
      'song.play()',
    ].join('\n');
    const python = [
      'song = Song(',
      '    bpm=90,',
      ')',
      'kick = song.drum(Drums.Kick808, "x...x...x...x...")',
      'song.play()',
    ].join('\n');
    for (const [text, language] of [
      [javaScript, 'javascript'],
      [python, 'python'],
    ] as const) {
      const read = parseCodeIn(text, language);
      if (read.status !== 'parsed') throw new Error(read.problem.message);
      expect(read.song.bpm).toBe(90);
      expect(stepsAt(text, read.lines)).toEqual(['x...x...x...x...']);
    }
  });

  it('reads steps typed in single or curly quotes, as the phone keyboard writes them', () => {
    const typed = (quote: string) =>
      [
        'song = Song(bpm=120)',
        `kick = song.drum(Drums.Kick808, ${quote}x...x...x...x...${quote})`,
      ].join('\n');
    for (const quote of ["'", '"']) {
      const read = parseCodeIn(typed(quote), 'python');
      expect(read.status === 'parsed' && read.song.channels.map(({ id }) => id)).toEqual(['kick']);
    }
  });

  it('says how many steps a pattern is missing in words that read in every language', () => {
    const python = ['song = Song(bpm=120)', 'kick = song.drum(Drums.Kick808, "x...")'].join('\n');
    const read = parseCodeIn(python, 'python');
    expect(read.status === 'failed' && read.problem.message).toBe(
      'This pattern has 4 steps, but 1 bar needs 16.',
    );
  });

  it('says what is wrong on the same line, with its code in the language', () => {
    const python = codeIn(CODE, 'python').text.replace('song.play()', 'song.play(1)');
    const read = parseCodeIn(python, 'python');
    expect(read).toMatchObject({ status: 'failed' });
    expect(read.status === 'failed' && read.problem.line).toBe(
      python.split('\n').indexOf('song.play(1)') + 1,
    );
  });
});

describe('messageIn', () => {
  it('spells the settings a message names the way the language does', () => {
    expect(messageIn('Volume goes from 0 to 1.', 'python')).toBe('volume goes from 0 to 1.');
    expect(messageIn('Mute is true or false.', 'python')).toBe('mute is True or False.');
    expect(messageIn('Volume goes from 0 to 1.', 'javascript')).toBe('volume goes from 0 to 1.');
    expect(messageIn('Volume goes from 0 to 1.', 'csharp')).toBe('Volume goes from 0 to 1.');
  });

  it('writes the code in a message in the language, and leaves the words alone', () => {
    const message = 'There is already a song. Make it once: var intro = song.Pattern(bars: 1);';
    expect(messageIn(message, 'python')).toBe(
      'There is already a song. Make it once: intro = song.pattern(bars=1)',
    );
    expect(messageIn(message, 'javascript')).toBe(
      'There is already a song. Make it once: const intro = song.pattern({ bars: 1 });',
    );
    expect(messageIn(message, 'typescript')).toBe(
      'There is already a song. Make it once: const intro: Pattern = song.pattern({ bars: 1 });',
    );
    expect(messageIn(message, 'java')).toBe(
      'There is already a song. Make it once: var intro = song.pattern().bars(1);',
    );
    expect(messageIn(message, 'cpp')).toBe(
      'There is already a song. Make it once: auto intro = song.pattern({.bars = 1});',
    );
  });

  it('names the sounds in a message as the language does', () => {
    const message = 'There is no Drums.Kick9. Try Drums.Kick808, Drums.OpenHat808 and more.';
    expect(messageIn(message, 'java')).toBe(
      'There is no Drums.KICK_9. Try Drums.KICK_808, Drums.OPEN_HAT_808 and more.',
    );
    expect(messageIn(message, 'cpp')).toBe(
      'There is no Drums::Kick9. Try Drums::Kick808, Drums::OpenHat808 and more.',
    );
    expect(messageIn(message, 'python')).toBe(message);
  });

  it('shows how to give the song an argument in the language', () => {
    const message = 'I can\'t read "bpm 120". Write it like Song(bpm: 120).';
    expect(messageIn(message, 'python')).toBe(
      'I can\'t read "bpm 120". Write it like Song(bpm=120).',
    );
    expect(messageIn(message, 'javascript')).toBe(
      'I can\'t read "bpm 120". Write it like Song({ bpm: 120 }).',
    );
    expect(messageIn(message, 'java')).toBe(
      'I can\'t read "bpm 120". Write it like Song().bpm(120).',
    );
  });
});
