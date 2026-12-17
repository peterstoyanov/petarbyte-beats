import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { channelLineIndex } from '@/features/studio/code/channelLine';

const parsed = parseSongCode(
  [
    'var song = new Song(bpm: 120);',
    'var kick = song.Drum(Drums.Kick808);',
    'var keys = song.Instrument(Instruments.ElectricPiano);',
    'var hat = song.Drum(Drums.Hat808);',
    'var verse = song.Pattern(bars: 1);',
    'verse.Hits(kick, "x...x...........");',
    'verse.Play(keys, 0, 2, "C4");',
    'verse.Play(keys, 4, 2, "E4");',
    'var hook = song.Pattern(bars: 1);',
    'hook.Hits(kick, "x.x.x.x.........");',
    'song.Play();',
  ].join('\n'),
);
if (parsed.status !== 'parsed') throw new Error(parsed.problem.message);
const { lines } = parsed;
const kick = requireChannelId('kick');
const keys = requireChannelId('keys');
const verse = requirePatternName('verse');
const hook = requirePatternName('hook');

describe('channelLineIndex', () => {
  it("finds a drum's steps in the pattern asked for", () => {
    expect(channelLineIndex(lines, kick, verse)).toBe(5);
    expect(channelLineIndex(lines, kick, hook)).toBe(9);
  });

  it("finds an instrument's first note in the pattern", () => {
    expect(channelLineIndex(lines, keys, verse)).toBe(6);
  });

  it('falls back on the line that makes the channel when it plays nothing there', () => {
    expect(channelLineIndex(lines, keys, hook)).toBe(2);
    expect(channelLineIndex(lines, requireChannelId('hat'), verse)).toBe(3);
  });

  it('finds nothing for a channel the code does not make', () => {
    expect(channelLineIndex(lines, requireChannelId('snare'), verse)).toBeUndefined();
  });
});
