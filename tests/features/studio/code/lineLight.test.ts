import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { requirePatternName } from '@/domain/song/ids';
import { lineLight } from '@/features/studio/code/lineLight';

const CODE = [
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...x...........");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(4, 2, "C4");',
  '',
  'song.Play();',
];
const parsed = parseSongCode(CODE.join('\n'));
if (parsed.status !== 'parsed') throw new Error('The code should parse.');
const MAIN = parsed.song.patterns[0].name;

const lightAt = (line: number, step: number, patternName = MAIN) =>
  lineLight(parsed.lines[line], CODE[line] ?? '', { patternName, step });

describe('lineLight', () => {
  it("lights a drum line at the step playing, and says whether it's a hit", () => {
    const kick = CODE[1] ?? '';
    expect(lightAt(1, 0)).toEqual({ kind: 'step', column: kick.indexOf('x'), isHit: true });
    expect(lightAt(1, 1)).toEqual({ kind: 'step', column: kick.indexOf('x') + 1, isHit: false });
  });

  it('lights a note line while its note sounds, brighter on its first step', () => {
    expect(lightAt(3, 3)).toBeUndefined();
    expect(lightAt(3, 4)).toEqual({ kind: 'note', channel: 'lead', isStart: true });
    expect(lightAt(3, 5)).toEqual({ kind: 'note', channel: 'lead', isStart: false });
    expect(lightAt(3, 6)).toBeUndefined();
  });

  it('lights nothing of another pattern, of a line that plays nothing, or while stopped', () => {
    expect(lightAt(1, 0, requirePatternName('verse'))).toBeUndefined();
    expect(lightAt(0, 0)).toBeUndefined();
    expect(lineLight(parsed.lines[1], CODE[1] ?? '', undefined)).toBeUndefined();
  });
});
