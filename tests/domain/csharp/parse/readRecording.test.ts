import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';

const LOW = [
  'var song = new Song(bpm: 120);',
  'var low = song.Drum(Drums.Kick808, "x...x...x...x...");',
  'var keys = song.Instrument(Instruments.ElectricPiano);',
];

const parse = (...lines: string[]) => parseSongCode([...LOW, ...lines].join('\n'));

describe('a channel that plays a sound of your own', () => {
  it('reads the recording it plays, and keeps its drum as the stand-in', () => {
    const result = parse('low.Recording = "low-1";');
    if (result.status !== 'parsed') throw new Error(result.problem.message);
    expect(result.song.channels[0]).toMatchObject({
      kind: 'drum',
      sound: 'kick808',
      recording: 'low-1',
    });
  });

  it('has no recording unless the code gives it one', () => {
    const result = parse();
    if (result.status !== 'parsed') throw new Error(result.problem.message);
    expect(result.song.channels[0]).not.toHaveProperty('recording');
  });

  it('writes the recording after the drum, and reads back what it wrote', () => {
    const code = [...LOW, 'low.Recording = "low-1";'].join('\n');
    const result = parseSongCode(code);
    if (result.status !== 'parsed') throw new Error(result.problem.message);
    const written = writeSongCode(result.song);
    expect(written).toContain('low.Recording = "low-1";');
    expect(parseSongCode(written)).toMatchObject({ status: 'parsed', song: result.song });
  });

  it('reads an instrument of your own, keeping its instrument as the stand-in', () => {
    const result = parse('keys.Recording = "warm-strings";');
    if (result.status !== 'parsed') throw new Error(result.problem.message);
    expect(result.song.channels[1]).toMatchObject({
      kind: 'instrument',
      sound: 'epiano',
      recording: 'warm-strings',
    });
    const written = writeSongCode(result.song);
    expect(written).toContain('keys.Recording = "warm-strings";');
    expect(parseSongCode(written)).toMatchObject({ status: 'parsed', song: result.song });
  });

  it.each([
    [
      'a channel that is not there',
      'snare.Recording = "low-1";',
      'There is no channel called "snare".',
    ],
    [
      'a name with capitals or spaces',
      'low.Recording = "My Cup";',
      'A sound of your own is named in lowercase letters, digits and hyphens, as "low-1".',
    ],
  ])('turns down a recording on %s', (_, line, message) => {
    expect(parse(line)).toEqual({ status: 'failed', problem: { line: 4, message } });
  });
});
