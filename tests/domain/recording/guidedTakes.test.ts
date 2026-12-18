import { describe, expect, it } from '@jest/globals';

import {
  GUIDED_TAKES,
  latestTakes,
  nextRecordingName,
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

describe('latestTakes', () => {
  it('picks the highest-numbered take of each role, and passes over other names', () => {
    const names = ['low-1', 'low-10', 'low-2', 'tick-1', 'tune-4', 'low-0', 'snap'].map(
      requireRecordingName,
    );
    expect(latestTakes(names)).toEqual({ low: 'low-10', tick: 'tick-1' });
  });

  it('has nothing for no recordings', () => {
    expect(latestTakes([])).toEqual({});
  });
});

describe('takeChannel', () => {
  it('is the drum alone for a role with no recording', () => {
    expect(takeChannel('low')).not.toHaveProperty('recording');
    expect(takeChannel('low')).toMatchObject({ id: 'low', sound: 'kick808' });
  });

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
