import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import {
  GUIDED_TAKES,
  nextRecordingName,
  starterBeat,
  TAKE_ROLES,
  takeChannel,
  takePreview,
} from '@/domain/recording/guidedTakes';
import { requireRecordingName } from '@/domain/song/ids';
import { isDrumId } from '@/domain/sounds/catalog';

const RECORDINGS = {
  low: requireRecordingName('low-1'),
  snap: requireRecordingName('snap-1'),
  tick: requireRecordingName('tick-3'),
};

describe('GUIDED_TAKES', () => {
  it('asks for every role, each with a drum to stand in for it', () => {
    for (const role of TAKE_ROLES) {
      expect(GUIDED_TAKES[role].title.length).toBeGreaterThan(0);
      expect(isDrumId(GUIDED_TAKES[role].standIn)).toBe(true);
    }
  });
});

describe('nextRecordingName', () => {
  it('numbers the takes of a role from 1, past the names taken', () => {
    expect(nextRecordingName('low', new Set())).toBe('low-1');
    expect(nextRecordingName('low', new Set(['low-1', 'low-2', 'snap-3']))).toBe('low-3');
    expect(nextRecordingName('snap', new Set(['low-1']))).toBe('snap-1');
  });
});

describe('starterBeat', () => {
  it('plays each recording on a drum named after its role, standing in with its drum', () => {
    const song = starterBeat(RECORDINGS);
    expect(song.channels).toMatchObject([
      { id: 'low', sound: 'kick808', recording: 'low-1' },
      { id: 'snap', sound: 'clap', recording: 'snap-1' },
      { id: 'tick', sound: 'hat808', recording: 'tick-3' },
    ]);
  });

  it('gives every sound some hits in a one-bar loop', () => {
    const [pattern] = starterBeat(RECORDINGS).patterns;
    expect(pattern.bars).toBe(1);
    for (const role of TAKE_ROLES) {
      expect(Object.entries(pattern.hits).find(([id]) => id === role)?.[1]).toContain(1);
    }
  });

  it('writes code that reads back as the same song', () => {
    const song = starterBeat(RECORDINGS);
    expect(parseSongCode(writeSongCode(song))).toMatchObject({ status: 'parsed', song });
  });
});

describe('takeChannel', () => {
  it('plays the recording on a drum named after its role, standing in with its drum', () => {
    expect(takeChannel('tick', RECORDINGS.tick)).toMatchObject({
      kind: 'drum',
      id: 'tick',
      sound: 'hat808',
      recording: 'tick-3',
    });
  });
});

describe('takePreview', () => {
  it('is a song of the one recording, which plays nothing by itself', () => {
    const { song, channel } = takePreview('snap', RECORDINGS.snap);
    expect(song.channels).toEqual([channel]);
    expect(channel).toMatchObject({ id: 'snap', recording: 'snap-1', sound: 'clap' });
    const steps = song.patterns.flatMap((pattern) => Object.values(pattern.hits).flat());
    expect(steps.length).toBeGreaterThan(0);
    expect(steps.every((step) => step === 0)).toBe(true);
  });
});
