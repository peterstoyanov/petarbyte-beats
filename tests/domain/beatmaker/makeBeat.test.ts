import { describe, expect, it } from '@jest/globals';

import {
  beatFingerprint,
  beatSong,
  parseBeatRecipe,
  planBeat,
  REEL_CHANNELS,
  SHOWN_BARS,
  TAKE_DRUMS,
} from '@/domain/beatmaker/makeBeat';
import { composeSong, outlineSong } from '@/domain/composer/composeSong';
import { GENRE_IDS } from '@/domain/composer/genres';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { TAKE_ROLES } from '@/domain/recording/guidedTakes';
import { requireChannelId, requireRecordingName } from '@/domain/song/ids';
import { stepCount } from '@/domain/song/limits';
import type { Song } from '@/domain/song/types';

const RECORDINGS = {
  low: requireRecordingName('low-1'),
  snap: requireRecordingName('snap-2'),
  tick: requireRecordingName('tick-1'),
};
const SEEDS = Array.from({ length: 12 }, (_, index) => index * 7919);
/** A tune heard in A minor: A, C, A. */
const TUNE = [
  { startSeconds: 0, seconds: 0.4, pitch: 69 },
  { startSeconds: 0.5, seconds: 0.4, pitch: 72 },
  { startSeconds: 1, seconds: 0.6, pitch: 69 },
];

const channelOf = (song: Song, id: string) =>
  song.channels.find((channel) => channel.id === requireChannelId(id));

const notesOf = (song: Song, pattern: string, channel: string) =>
  song.patterns.find((candidate) => candidate.name === pattern)?.notes[requireChannelId(channel)] ??
  [];

describe('parseBeatRecipe', () => {
  it('reads a style and a seed from a link', () => {
    expect(parseBeatRecipe('amapiano', '32')).toEqual({ style: 'amapiano', seed: 32 });
    expect(parseBeatRecipe('trap', '0')).toEqual({ style: 'trap', seed: 0 });
  });

  it('reads nothing unless both are there and make sense', () => {
    for (const [style, seed] of [
      ['amapiano', undefined],
      [undefined, '32'],
      ['polka', '32'],
      ['amapiano', '-1'],
      ['amapiano', '1.5'],
      ['amapiano', '1e3'],
      ['amapiano', '1234567890'],
      ['amapiano', ['1', '2']],
      ['toString', '1'],
    ]) {
      expect(parseBeatRecipe(style, seed)).toBeUndefined();
    }
  });
});

describe('planBeat', () => {
  it('makes the same beat from the same recipe', () => {
    expect(planBeat({ style: 'trap', seed: 5 })).toEqual(planBeat({ style: 'trap', seed: 5 }));
  });

  it("is the song the composer writes for the recipe's genre and seed", () => {
    expect(planBeat({ style: 'afrobeats', seed: 3 }).song).toEqual(
      composeSong({ genre: 'afrobeats', seed: 3 }),
    );
  });

  it('makes many different beats in a style', () => {
    const fingerprints = new Set(
      SEEDS.map((seed) => beatFingerprint(planBeat({ style: 'lofi', seed }))),
    );
    expect(fingerprints.size).toBeGreaterThan(SEEDS.length / 2);
  });

  it('makes unlike beats from one seed in every genre', () => {
    const fingerprints = new Set(
      GENRE_IDS.map((style) => beatFingerprint(planBeat({ style, seed: 1 }))),
    );
    expect(fingerprints.size).toBe(GENRE_IDS.length);
  });

  it('starts on the hook, and shows what each sound plays in its first bars', () => {
    for (const style of GENRE_IDS) {
      const plan = planBeat({ style, seed: 2 });
      const hook = plan.song.patterns[plan.hookIndex];
      expect(['chorus', 'hook', 'drop']).toContain(hook?.name);
      for (const role of TAKE_ROLES) {
        const hits = hook?.hits[requireChannelId(TAKE_DRUMS[role])] ?? [];
        expect(plan.steps[role]).toHaveLength(stepCount(SHOWN_BARS));
        expect(plan.steps[role]).toEqual(hits.slice(0, stepCount(SHOWN_BARS)));
      }
      expect(plan.steps.low.some((step) => step > 0)).toBe(true);
    }
  });

  it('tunes each sound a few semitones at most, a hip-hop kick always down', () => {
    for (const seed of SEEDS) {
      const { tuning } = planBeat({ style: 'drill', seed });
      expect(tuning.low).toBeGreaterThanOrEqual(-5);
      expect(tuning.low).toBeLessThanOrEqual(-1);
      for (const role of TAKE_ROLES) expect(Math.abs(tuning[role])).toBeLessThanOrEqual(5);
    }
  });
});

describe('beatSong', () => {
  const plan = planBeat({ style: 'boomBap', seed: 11 });

  it('plays each recording on the drum it stands for, tuned as planned', () => {
    const song = beatSong(plan, RECORDINGS);
    expect(channelOf(song, 'kick')).toMatchObject({ recording: 'low-1', pitch: plan.tuning.low });
    expect(channelOf(song, 'snare')).toMatchObject({
      recording: 'snap-2',
      pitch: plan.tuning.snap,
    });
    expect(channelOf(song, 'hat')).toMatchObject({ recording: 'tick-1', pitch: plan.tuning.tick });
  });

  it("keeps the genre's own drum where there is no recording, and the rest of the song", () => {
    const song = beatSong(plan, { low: RECORDINGS.low });
    expect(channelOf(song, 'snare')).toEqual(channelOf(plan.song, 'snare'));
    expect(channelOf(song, 'hat')).toEqual(channelOf(plan.song, 'hat'));
    expect({ ...song, channels: [] }).toEqual({ ...plan.song, channels: [] });
  });

  it('is a whole song, from its intro to its outro, in every genre', () => {
    const song = beatSong(plan, RECORDINGS);
    expect(song.arrangement).toContain('verse');
    expect(song.arrangement).toContain('hook');
    for (const style of GENRE_IDS) {
      for (const seed of SEEDS) {
        const { arrangement } = planBeat({ style, seed }).song;
        expect([arrangement[0], arrangement.at(-1)]).toEqual(['intro', 'outro']);
      }
    }
  });

  it('plays a tune as the hook of every chorus, in the key it was heard in', () => {
    const song = beatSong(plan, RECORDINGS, TUNE);
    const hook = notesOf(song, 'hook', 'lead');

    expect(outlineSong({ genre: 'boomBap', seed: 11 }).scale).toBe('minor');
    expect(song.key).toBe('A minor');
    // A short tune fills a bar, so it plays in each of the chorus's four.
    expect(hook.map((note) => note.step)).toEqual([0, 5, 10, 16, 21, 26, 32, 37, 42, 48, 53, 58]);
    expect(new Set(hook.map((note) => note.midi % 12))).toEqual(new Set([9, 0]));
    expect(notesOf(song, 'verse', 'lead')).not.toEqual(notesOf(plan.song, 'verse', 'lead'));
    expect(song.patterns.map((pattern) => pattern.hits)).toEqual(
      plan.song.patterns.map((pattern) => pattern.hits),
    );
  });

  it('plays its own hook when no notes were heard', () => {
    expect(beatSong(plan, RECORDINGS, [])).toEqual(beatSong(plan, RECORDINGS));
  });

  it('writes code that reads back as the same song, with a tune or without', () => {
    for (const style of GENRE_IDS) {
      const one = planBeat({ style, seed: 3 });
      for (const song of [beatSong(one, RECORDINGS), beatSong(one, RECORDINGS, TUNE)]) {
        expect(parseSongCode(writeSongCode(song))).toMatchObject({ status: 'parsed', song });
      }
    }
  });
});

describe('REEL_CHANNELS', () => {
  it("names the recorded sounds' drums, the bass and the lead, all in every beat", () => {
    expect(REEL_CHANNELS).toEqual(['kick', 'snare', 'hat', 'bass', 'lead']);
    for (const style of GENRE_IDS) {
      const ids = planBeat({ style, seed: 1 }).song.channels.map((channel) => channel.id);
      expect(ids).toEqual(expect.arrayContaining([...REEL_CHANNELS]));
    }
  });
});
