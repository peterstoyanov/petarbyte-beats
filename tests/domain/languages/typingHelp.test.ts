import { describe, expect, it } from '@jest/globals';

import { codeSymbols, insertText, soundSuggestions } from '@/domain/languages/typingHelp';

describe('insertText', () => {
  it('puts text at the cursor and moves the cursor past it', () => {
    expect(insertText('ab', { start: 1, end: 1 }, '"')).toEqual({ text: 'a"b', cursor: 2 });
  });

  it('puts text in place of a selection', () => {
    expect(insertText('a..d', { start: 1, end: 3 }, 'x')).toEqual({ text: 'axd', cursor: 2 });
  });

  it('finishes a word half typed rather than repeating it', () => {
    const text = 'song.Drum(Drums.Ki';
    expect(insertText(text, { start: text.length, end: text.length }, 'Kick808', 2)).toEqual({
      text: 'song.Drum(Drums.Kick808',
      cursor: 23,
    });
  });
});

describe('codeSymbols', () => {
  it('offers the semicolon only to the languages that end lines with one', () => {
    expect(codeSymbols('csharp')).toContain(';');
    expect(codeSymbols('javascript')).toContain(';');
    expect(codeSymbols('python')).not.toContain(';');
    expect(codeSymbols('python')).toEqual(expect.arrayContaining(['"', 'x', '.', '(', ')']));
  });
});

describe('soundSuggestions', () => {
  it('names the drums after Drums., narrowed by what is typed', () => {
    expect(soundSuggestions('var kick = song.Drum(Drums.', 'csharp').names).toContain('Kick808');
    expect(soundSuggestions('song.Drum(Drums.kick', 'csharp')).toEqual({
      names: ['Kick808', 'Kick909'],
      typed: 4,
    });
  });

  it('names the instruments after Instruments., and never a drum there', () => {
    const { names } = soundSuggestions('song.instrument(Instruments.', 'javascript');
    expect(names).toContain('Bass808');
    expect(names).not.toContain('Kick808');
  });

  it('suggests nothing anywhere else', () => {
    expect(soundSuggestions('var kick = ', 'csharp')).toEqual({ names: [], typed: 0 });
    expect(soundSuggestions('Drums.Kick808, "x', 'csharp')).toEqual({ names: [], typed: 0 });
  });

  it('names the sounds after the scope C++ reaches them through', () => {
    expect(soundSuggestions('auto kick = song.drum(Drums::Kick', 'cpp')).toEqual({
      names: ['Kick808', 'Kick909'],
      typed: 4,
    });
  });

  it('names the sounds as Java constants in Java', () => {
    expect(soundSuggestions('var hat = song.drum(Drums.open', 'java')).toEqual({
      names: ['OPEN_HAT_808', 'OPEN_HAT_909'],
      typed: 4,
    });
  });
});
