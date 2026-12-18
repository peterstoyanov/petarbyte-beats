import { describe, expect, it } from '@jest/globals';

import { splitTokensAt, tokenizeLine, type CodeToken } from '@/domain/csharp/codeTokens';

const kinds = (tokens: readonly CodeToken[]) =>
  tokens.filter(({ kind }) => kind !== 'plain').map(({ kind, text }) => `${kind}:${text}`);

describe('tokenizeLine', () => {
  it("colors Python's comments and words, and keeps # as text in C#", () => {
    expect(tokenizeLine('kick.mute = True # quiet', 'python')).toContainEqual({
      kind: 'comment',
      text: '# quiet',
    });
    expect(tokenizeLine('kick.mute = True', 'python')).toContainEqual({
      kind: 'keyword',
      text: 'True',
    });
    expect(tokenizeLine('const kick = 1; # not a comment', 'javascript')).not.toContainEqual(
      expect.objectContaining({ kind: 'comment' }),
    );
  });

  it('colors a string in single quotes in JavaScript, TypeScript and Python, and a char in C#', () => {
    for (const language of ['javascript', 'typescript', 'python'] as const) {
      expect(tokenizeLine("song.drum(Drums.Clap, '..x.')", language)).toContainEqual({
        kind: 'string',
        text: "'..x.'",
      });
      expect(tokenizeLine("p = 'x..", language)).toContainEqual({ kind: 'string', text: "'x.." });
    }
    expect(tokenizeLine("var c = 'x';", 'csharp')).toContainEqual({ kind: 'string', text: "'x'" });
    expect(tokenizeLine("var c = 'x..';", 'csharp')).not.toContainEqual({
      kind: 'string',
      text: "'x..'",
    });
  });

  it('colors a channel declaration as the web studio does', () => {
    expect(kinds(tokenizeLine('var kick = song.Drum(Drums.Kick808, "x...x...");'))).toEqual([
      'keyword:var',
      'function:Drum',
      'type:Drums',
      'string:"x...x..."',
    ]);
  });

  it('colors the types TypeScript names, and the same names called as methods in C#', () => {
    expect(
      kinds(tokenizeLine('const kick: Drum = song.drum(Drums.Kick808);', 'typescript')),
    ).toEqual(['keyword:const', 'type:Drum', 'function:drum', 'type:Drums']);
    expect(kinds(tokenizeLine('var intro = song.Pattern(bars: 2);'))).toEqual([
      'keyword:var',
      'function:Pattern',
      'number:2',
    ]);
  });

  it("colors C++'s auto, and its char in single quotes", () => {
    expect(kinds(tokenizeLine('auto kick = song.drum(Drums::Kick808);', 'cpp'))).toEqual([
      'keyword:auto',
      'function:drum',
      'type:Drums',
    ]);
    expect(tokenizeLine("char c = 'x';", 'cpp')).toContainEqual({ kind: 'string', text: "'x'" });
  });

  it('colors numbers, a comment to the end of the line, and a type called as one', () => {
    expect(kinds(tokenizeLine('var song = new Song(bpm: 120); // a 0.5 swing'))).toEqual([
      'keyword:var',
      'keyword:new',
      'type:Song',
      'number:120',
      'comment:// a 0.5 swing',
    ]);
  });

  it('colors a string that is not closed yet, as one being typed', () => {
    expect(kinds(tokenizeLine('lead.Play(0, 2, "C4'))).toEqual([
      'function:Play',
      'number:0',
      'number:2',
      'string:"C4',
    ]);
  });

  it('keeps every character, in order, with plain pieces joined', () => {
    const line = 'lead.Volume = 0.8;  ';
    const tokens = tokenizeLine(line);
    expect(tokens.map(({ text }) => text).join('')).toBe(line);
    expect(tokens).toEqual([
      { kind: 'plain', text: 'lead.Volume = ' },
      { kind: 'number', text: '0.8' },
      { kind: 'plain', text: ';  ' },
    ]);
    expect(tokenizeLine('')).toEqual([]);
  });
});

describe('splitTokensAt', () => {
  it("splits a line around one character, every piece keeping its token's kind", () => {
    const line = 'A.Hits(kick, "x...x...");';
    const column = line.indexOf('x', line.indexOf('"') + 2);
    const { before, at, after } = splitTokensAt(tokenizeLine(line), column);
    expect(at).toEqual({ kind: 'string', text: 'x' });
    expect(before.at(-1)).toEqual({ kind: 'string', text: '"x...' });
    expect(after[0]).toEqual({ kind: 'string', text: '..."' });
    expect([...before, at, ...after].map((token) => token?.text).join('')).toBe(line);
  });

  it('finds nothing past the end of the line', () => {
    const tokens = tokenizeLine('song.Play();');
    expect(splitTokensAt(tokens, 40)).toEqual({ before: tokens, at: undefined, after: [] });
  });
});
