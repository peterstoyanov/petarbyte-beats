import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { CSHARP_SOUND_NAMES } from '@/domain/csharp/vocabulary';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { CODE_LANGUAGES, isCodeLanguage, LANGUAGE_NAMES } from '@/domain/languages/codeLanguages';
import { fromCSharp, toCSharp } from '@/domain/languages/translateCode';

import { PRESET_CODES } from '../../support/presets';

const lines = (...code: string[]) => code.join('\n');

const SHORT = lines(
  '// PetarByte Beats: this beat, written as C# code.',
  'var song = new Song(bpm: 120, bars: 1, swing: 0, key: "A minor");',
  'var kick = song.Drum(Drums.Kick808, "x...x...x...x...");',
  'kick.Volume = 0.7;',
  'kick.Mute = true;',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4 E4", velocity: 0.5); // a chord',
  'var intro = song.Pattern(bars: 2);',
  'song.Arrange(intro, intro);',
  'song.Play();',
);

describe('translateCode', () => {
  it('writes the code in JavaScript', () => {
    expect(fromCSharp(SHORT, 'javascript')).toBe(
      lines(
        '// PetarByte Beats: this beat, written as JavaScript code.',
        'const song = new Song({ bpm: 120, bars: 1, swing: 0, key: "A minor" });',
        'const kick = song.drum(Drums.Kick808, "x...x...x...x...");',
        'kick.volume = 0.7;',
        'kick.mute = true;',
        'const lead = song.instrument(Instruments.Pluck);',
        'lead.play(0, 2, "C4 E4", { velocity: 0.5 }); // a chord',
        'const intro = song.pattern({ bars: 2 });',
        'song.arrange(intro, intro);',
        'song.play();',
      ),
    );
  });

  it('writes the code in TypeScript, with the type of what each line makes', () => {
    expect(fromCSharp(SHORT, 'typescript')).toBe(
      lines(
        '// PetarByte Beats: this beat, written as TypeScript code.',
        'const song: Song = new Song({ bpm: 120, bars: 1, swing: 0, key: "A minor" });',
        'const kick: Drum = song.drum(Drums.Kick808, "x...x...x...x...");',
        'kick.volume = 0.7;',
        'kick.mute = true;',
        'const lead: Instrument = song.instrument(Instruments.Pluck);',
        'lead.play(0, 2, "C4 E4", { velocity: 0.5 }); // a chord',
        'const intro: Pattern = song.pattern({ bars: 2 });',
        'song.arrange(intro, intro);',
        'song.play();',
      ),
    );
  });

  it('keeps the steps of drums written in a column lined up in TypeScript', () => {
    const column = lines(
      'var kick  = song.Drum(Drums.Kick909,  "x...");',
      'var snare = song.Drum(Drums.Snare909, "....");',
    );
    expect(fromCSharp(column, 'typescript')).toBe(
      lines(
        'const kick: Drum  = song.drum(Drums.Kick909,  "x...");',
        'const snare: Drum = song.drum(Drums.Snare909, "....");',
      ),
    );
  });

  it('reads TypeScript with the types left out, or spaced its own way', () => {
    expect(toCSharp('let kick = song.drum(Drums.Kick909, "x...")', 'typescript')).toBe(
      'var kick = song.Drum(Drums.Kick909, "x...");',
    );
    expect(toCSharp('const kick : Drum = song.drum(Drums.Kick909);', 'typescript')).toBe(
      'var kick = song.Drum(Drums.Kick909);',
    );
    expect(toCSharp('const steps = 4;', 'typescript')).toBe('var steps = 4;');
    expect(fromCSharp('var steps = 4;', 'typescript')).toBe('const steps = 4;');
    expect(fromCSharp('var made = song.Make(1);', 'typescript')).toBe('const made = song.make(1);');
  });

  it('writes the code in Java, with named arguments chained as a builder takes them', () => {
    expect(fromCSharp(SHORT, 'java')).toBe(
      lines(
        '// PetarByte Beats: this beat, written as Java code.',
        'var song = new Song().bpm(120).bars(1).swing(0).key("A minor");',
        'var kick = song.drum(Drums.KICK_808, "x...x...x...x...");',
        'kick.volume = 0.7;',
        'kick.mute = true;',
        'var lead = song.instrument(Instruments.PLUCK);',
        'lead.play(0, 2, "C4 E4").velocity(0.5); // a chord',
        'var intro = song.pattern().bars(2);',
        'song.arrange(intro, intro);',
        'song.play();',
      ),
    );
  });

  it('keeps the steps of drums written in a column lined up in Java', () => {
    const column = lines(
      'var kick    = song.Drum(Drums.Kick808,    "x...");',
      'var clap    = song.Drum(Drums.Clap,       "....");',
      'var openhat = song.Drum(Drums.OpenHat808, "..x.");',
      '',
      'var hat = song.Drum(Drums.Hat909, "x.x.");',
    );
    const java = lines(
      'var kick    = song.drum(Drums.KICK_808,     "x...");',
      'var clap    = song.drum(Drums.CLAP,         "....");',
      'var openhat = song.drum(Drums.OPEN_HAT_808, "..x.");',
      '',
      'var hat = song.drum(Drums.HAT_909, "x.x.");',
    );
    expect(fromCSharp(column, 'java')).toBe(java);
    expect(toCSharp(java, 'java')).toBe(column);
  });

  it('spells every sound as a Java constant, and back', () => {
    for (const name of Object.values(CSHARP_SOUND_NAMES)) {
      const code = `var a = song.Drum(Drums.${name}, "x");`;
      expect(fromCSharp(code, 'java')).toMatch(/Drums\.[A-Z][A-Z0-9_]*,/);
      expect(toCSharp(fromCSharp(code, 'java'), 'java')).toBe(code);
    }
    expect(fromCSharp('song.Instrument(Instruments.Acid303);', 'java')).toBe(
      'song.instrument(Instruments.ACID_303);',
    );
  });

  it('reads Java written its own way', () => {
    // A builder over several lines, as Java people break a long one.
    expect(
      toCSharp(lines('var song = new Song()', '    .bpm(90)', '    .swing(10);'), 'java'),
    ).toBe(lines('var song = new Song(', '    bpm: 90,', '    swing: 10);'));
    expect(toCSharp('lead.play(0, 2, "C4") .velocity(0.5);', 'java')).toBe(
      'lead.Play(0, 2, "C4", velocity: 0.5);',
    );
    // A sound named as C# names it, which is no constant, is read as it is.
    expect(toCSharp('var kick = song.drum(Drums.Kick808);', 'java')).toBe(
      'var kick = song.Drum(Drums.Kick808);',
    );
    expect(toCSharp('song.play(); // done', 'java')).toBe('song.Play(); // done');
  });

  it('keeps named arguments on the lines they were on in Java', () => {
    const java = fromCSharp(
      lines('var song = new Song(', '    bpm: 90,', '    swing: 10', ');'),
      'java',
    );
    expect(java).toBe(lines('var song = new Song()', '    .bpm(90)', '    .swing(10)', ';'));
    expect(toCSharp(java, 'java')).toBe(
      lines('var song = new Song(', '    bpm: 90,', '    swing: 10)', ';'),
    );
    // A call with named arguments inside another's arguments keeps its own chain.
    const nested = 'intro.Play(lead, song.Notes(0, bars: 2), velocity: 0.5);';
    expect(fromCSharp(nested, 'java')).toBe(
      'intro.play(lead, song.notes(0).bars(2)).velocity(0.5);',
    );
    expect(toCSharp(fromCSharp(nested, 'java'), 'java')).toBe(nested);
  });

  it('writes the code in C++, with named arguments as designated initializers', () => {
    expect(fromCSharp(SHORT, 'cpp')).toBe(
      lines(
        '// PetarByte Beats: this beat, written as C++ code.',
        'auto song = Song({.bpm = 120, .bars = 1, .swing = 0, .key = "A minor"});',
        'auto kick = song.drum(Drums::Kick808, "x...x...x...x...");',
        'kick.volume = 0.7;',
        'kick.mute = true;',
        'auto lead = song.instrument(Instruments::Pluck);',
        'lead.play(0, 2, "C4 E4", {.velocity = 0.5}); // a chord',
        'auto intro = song.pattern({.bars = 2});',
        'song.arrange(intro, intro);',
        'song.play();',
      ),
    );
    expect(fromCSharp('kick.ReleaseSeconds = 1;', 'cpp')).toBe('kick.release_seconds = 1;');
  });

  it('reads C++ written its own way', () => {
    expect(toCSharp('auto song = Song({ .bpm = 90, .swing = 10 });', 'cpp')).toBe(
      'var song = new Song(bpm: 90, swing: 10);',
    );
    expect(toCSharp('auto kick = song.drum(Drums.Kick808);', 'cpp')).toBe(
      'var kick = song.Drum(Drums.Kick808);',
    );
    expect(toCSharp('lead.play(0, 2, "C4", {.velocity = .5});', 'cpp')).toBe(
      'lead.Play(0, 2, "C4", velocity: .5);',
    );
    expect(toCSharp('song.play(); // done', 'cpp')).toBe('song.Play(); // done');
    // A colon outside a call is no named argument, nor a scope with no list of sounds before it.
    expect(fromCSharp('// Make it once: var a = 1;', 'cpp')).toBe('// Make it once: var a = 1;');
    expect(toCSharp('auto a = b ? 1 : 2;', 'cpp')).toBe('var a = b ? 1 : 2;');
  });

  it('writes the code in Python', () => {
    expect(fromCSharp(SHORT, 'python')).toBe(
      lines(
        '# PetarByte Beats: this beat, written as Python code.',
        'song = Song(bpm=120, bars=1, swing=0, key="A minor")',
        'kick = song.drum(Drums.Kick808, "x...x...x...x...")',
        'kick.volume = 0.7',
        'kick.mute = True',
        'lead = song.instrument(Instruments.Pluck)',
        'lead.play(0, 2, "C4 E4", velocity=0.5) # a chord',
        'intro = song.pattern(bars=2)',
        'song.arrange(intro, intro)',
        'song.play()',
      ),
    );
  });

  it('keeps C# as it is', () => {
    expect(fromCSharp(SHORT, 'csharp')).toBe(SHORT);
    expect(toCSharp(SHORT, 'csharp')).toBe(SHORT);
  });

  it('leaves strings alone, whatever is in them', () => {
    const code = 'var a = song.Drum(Drums.Clap, "var x: true; // not a comment");';
    expect(fromCSharp(code, 'python')).toBe(
      'a = song.drum(Drums.Clap, "var x: true; // not a comment")',
    );
    expect(toCSharp(fromCSharp(code, 'python'), 'python')).toBe(code);
  });

  it('reads code people write their own way', () => {
    expect(toCSharp('let kick = song.drum(Drums.Kick909, "x...");', 'javascript')).toBe(
      'var kick = song.Drum(Drums.Kick909, "x...");',
    );
    expect(toCSharp('kick.release_seconds = 1', 'python')).toBe('kick.ReleaseSeconds = 1;');
    expect(fromCSharp('kick.ReleaseSeconds = 1;', 'python')).toBe('kick.release_seconds = 1');
    // A call over several lines ends once, where it closes.
    expect(toCSharp(lines('song.arrange(', '  intro,', '  intro)'), 'python')).toBe(
      lines('song.Arrange(', '  intro,', '  intro);'),
    );
    expect(toCSharp(lines('song = Song(bpm=90)', '', 'song.play()'), 'python')).toBe(
      lines('var song = new Song(bpm: 90);', '', 'song.Play();'),
    );
  });

  it('reads JavaScript written without semicolons, and last arguments with a comma', () => {
    expect(
      toCSharp(
        lines(
          'const song = new Song({',
          '  bpm: 90,',
          '})',
          'const kick = song.drum(Drums.Kick808, "x...",)',
          'song.play()',
        ),
        'javascript',
      ),
    ).toBe(
      lines(
        'var song = new Song(',
        '  bpm: 90',
        ');',
        'var kick = song.Drum(Drums.Kick808, "x...");',
        'song.Play();',
      ),
    );
    expect(toCSharp('song.play(); // done', 'javascript')).toBe('song.Play(); // done');
  });

  it('reads strings in single quotes, as JavaScript and Python people write them', () => {
    expect(toCSharp("const kick = song.drum(Drums.Kick808, 'x...')", 'javascript')).toBe(
      'var kick = song.Drum(Drums.Kick808, "x...");',
    );
    expect(toCSharp("kick = song.drum(Drums.Kick808, 'x...')", 'python')).toBe(
      'var kick = song.Drum(Drums.Kick808, "x...");',
    );
    expect(toCSharp("lead.play(0, 4, 'C#4')", 'python')).toBe('lead.Play(0, 4, "C#4");');
    expect(toCSharp(String.raw`intro = song.pattern('it\'s "x"')`, 'python')).toBe(
      String.raw`var intro = song.Pattern("it's \"x\"");`,
    );
    expect(toCSharp("intro = song.pattern('open", 'python')).toBe('var intro = song.Pattern("open');
  });

  it('leaves single quotes alone in C#', () => {
    expect(toCSharp("var kick = song.Drum(Drums.Kick808, 'x...');", 'csharp')).toBe(
      "var kick = song.Drum(Drums.Kick808, 'x...');",
    );
  });

  it('reads Python with a comma after the last argument', () => {
    expect(toCSharp(lines('song = Song(', '    bpm=90,', ')'), 'python')).toBe(
      lines('var song = new Song(', '    bpm: 90', ');'),
    );
  });

  it('spells the methods a comment names the way the language does', () => {
    const comment = '// Instruments: Play(step, length in steps, notes).';
    expect(fromCSharp(comment, 'python')).toBe(
      '# Instruments: play(step, length in steps, notes).',
    );
    expect(fromCSharp(comment, 'javascript')).toBe(
      '// Instruments: play(step, length in steps, notes).',
    );
    expect(toCSharp(fromCSharp(comment, 'python'), 'python')).toBe(comment);
  });

  it('keeps every line where it was', () => {
    for (const language of CODE_LANGUAGES) {
      expect(fromCSharp(SHORT, language).split('\n')).toHaveLength(SHORT.split('\n').length);
    }
  });

  it.each(PRESET_CODES)('takes %s to every language and back unchanged', (_id, code) => {
    for (const language of CODE_LANGUAGES) {
      expect(toCSharp(fromCSharp(code, language), language)).toBe(code);
    }
  });

  it.each(PRESET_CODES)(
    'takes the code written for %s to every language and back unchanged',
    (_id, code) => {
      const parsed = parseSongCode(code);
      if (parsed.status !== 'parsed') throw new Error(parsed.problem.message);
      const written = writeSongCode(parsed.song);
      for (const language of CODE_LANGUAGES) {
        expect(toCSharp(fromCSharp(written, language), language)).toBe(written);
      }
    },
  );
});

describe('isCodeLanguage', () => {
  it('knows its languages and nothing else', () => {
    expect(CODE_LANGUAGES.every(isCodeLanguage)).toBe(true);
    expect(isCodeLanguage('ruby')).toBe(false);
  });

  it('names every language for a sentence', () => {
    expect(LANGUAGE_NAMES).toBe('C#, JavaScript, TypeScript, Python, Java or C++');
  });
});
