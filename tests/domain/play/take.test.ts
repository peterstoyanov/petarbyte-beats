import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import {
  EMPTY_TAKE,
  finishTake,
  KEYS_CHANNEL,
  keysChannel,
  keysSong,
  pressInTake,
  releaseInTake,
  takeSong,
  TAKE_BPM,
  type PlayedNote,
} from '@/domain/play/take';

/** A sixteenth at the take's tempo, in seconds. */
const STEP = 60 / TAKE_BPM / 4;

const notesOf = (song: ReturnType<typeof takeSong>) =>
  song.patterns.map((pattern) => pattern.notes[KEYS_CHANNEL] ?? []);

describe('a take on the keys', () => {
  it('keeps each note from when its key went down until it came up', () => {
    let take = pressInTake(EMPTY_TAKE, 60, 1);
    take = pressInTake(take, 64, 1.5);
    take = releaseInTake(take, 60, 2);
    take = releaseInTake(take, 64, 2.25);
    expect(finishTake(take, 3)).toEqual([
      { midi: 60, startSeconds: 1, seconds: 1 },
      { midi: 64, startSeconds: 1.5, seconds: 0.75 },
    ]);
  });

  it('lets go the keys still held when it ends', () => {
    const take = pressInTake(EMPTY_TAKE, 67, 2);
    expect(finishTake(take, 2.5)).toEqual([{ midi: 67, startSeconds: 2, seconds: 0.5 }]);
  });

  it('ignores a key pressed again while held, and one let go that was never pressed', () => {
    const held = pressInTake(EMPTY_TAKE, 60, 1);
    expect(pressInTake(held, 60, 2)).toBe(held);
    expect(releaseInTake(EMPTY_TAKE, 60, 1)).toBe(EMPTY_TAKE);
  });
});

describe('a take as a song', () => {
  const channel = keysChannel('violins');

  it('starts with one channel on the instrument and nothing written', () => {
    const song = keysSong(channel);
    expect(song.channels).toEqual([channel]);
    expect(song.bpm).toBe(TAKE_BPM);
    expect(song.patterns[0].notes).toEqual({});
  });

  it('puts the notes on the step grid, the first one on the first step', () => {
    const played: PlayedNote[] = [
      { midi: 60, startSeconds: 3, seconds: STEP * 4 },
      { midi: 62, startSeconds: 3 + STEP * 4.2, seconds: STEP * 0.3 },
    ];
    const song = takeSong(channel, played);
    expect(notesOf(song)).toEqual([
      [
        { step: 0, length: 4, midi: 60, velocity: 0.8 },
        { step: 4, length: 1, midi: 62, velocity: 0.8 },
      ],
    ]);
    expect(song.patterns[0].bars).toBe(1);
    expect(song.arrangement).toEqual(['part1']);
  });

  it('ends a note where the same key is played again, and keeps one of two on one step', () => {
    const song = takeSong(channel, [
      { midi: 60, startSeconds: 0, seconds: STEP * 8 },
      { midi: 60, startSeconds: STEP * 0.1, seconds: STEP },
      { midi: 60, startSeconds: STEP * 2, seconds: STEP * 2 },
    ]);
    expect(notesOf(song)[0]?.map(({ step, length }) => [step, length])).toEqual([
      [0, 2],
      [2, 2],
    ]);
  });

  it('cuts a long take into patterns of eight bars', () => {
    const tenBars = 10 * 16 * STEP;
    const song = takeSong(channel, [
      { midi: 60, startSeconds: 0, seconds: STEP },
      { midi: 72, startSeconds: tenBars - STEP, seconds: STEP },
    ]);
    expect(song.patterns.map((pattern) => pattern.bars)).toEqual([8, 2]);
    expect(notesOf(song)[1]).toEqual([{ step: 31, length: 1, midi: 72, velocity: 0.8 }]);
  });

  it('writes code the studio reads back as the same song', () => {
    const song = takeSong(channel, [
      { midi: 60, startSeconds: 0, seconds: STEP * 2 },
      { midi: 64, startSeconds: STEP * 2, seconds: STEP * 2 },
      { midi: 67, startSeconds: STEP * 4, seconds: STEP * 4 },
    ]);
    const read = parseSongCode(writeSongCode(song));
    expect(read.status).toBe('parsed');
    if (read.status === 'parsed') expect(read.song.patterns).toEqual(song.patterns);
  });
});
