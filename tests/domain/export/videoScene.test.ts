import { describe, expect, it } from '@jest/globals';

import { beatSong, planBeat } from '@/domain/beatmaker/makeBeat';
import { renderPlan } from '@/domain/export/renderPlan';
import { VIDEO_HEIGHT, VIDEO_WIDTH, videoScene, videoSong } from '@/domain/export/videoScene';
import { requireRecordingName } from '@/domain/song/ids';
import { stepSeconds } from '@/domain/song/timing';

const plan = planBeat({ style: 'house', seed: 4 });
const TUNE = [
  { startSeconds: 0, seconds: 0.4, pitch: 69 },
  { startSeconds: 0.5, seconds: 0.4, pitch: 72 },
];
const beat = beatSong(plan, { low: requireRecordingName('low-1') }, TUNE);
const WORDS = { title: 'House', subtitle: '124 BPM', caption: 'Made of my own sounds' };

describe('videoSong', () => {
  it('loops the beat for at least fifteen seconds', () => {
    const song = videoSong(beat);
    const loopSeconds = 32 * stepSeconds(song.bpm);
    expect(song.arrangement.length * loopSeconds).toBeGreaterThanOrEqual(15);
    expect((song.arrangement.length - 1) * loopSeconds).toBeLessThan(15);
    expect(new Set(song.arrangement)).toEqual(new Set(['main']));
  });

  it('loops a very short beat no more than sixteen times', () => {
    const fast = { ...beat, bpm: 240, patterns: [{ ...beat.patterns[0], bars: 1 }] } as const;
    expect(videoSong(fast).arrangement).toHaveLength(15);
    expect(videoSong({ ...fast, bpm: 1000 }).arrangement).toHaveLength(16);
  });
});

describe('videoScene', () => {
  const song = videoSong(beat);
  const scene = videoScene(song, 'house', WORDS);

  it('is upright full HD, as long as the sound', () => {
    expect([scene.width, scene.height]).toEqual([VIDEO_WIDTH, VIDEO_HEIGHT]);
    expect(VIDEO_HEIGHT / VIDEO_WIDTH).toBeCloseTo(16 / 9);
    const plan = renderPlan(song);
    expect(scene.seconds).toBe(plan.seconds);
    expect(scene.leadInSeconds).toBe(plan.steps[0]?.time);
    expect(scene.playingSeconds).toBeLessThan(scene.seconds);
    expect(scene.loopSteps).toBe(32);
  });

  it('has a square for each step of each channel, each where it plays', () => {
    const channels = song.channels.length;
    expect(scene.cellX).toHaveLength(channels * 32);
    expect(scene.cellY).toHaveLength(channels * 32);
    expect(scene.cellStep).toHaveLength(channels * 32);
    expect(new Set(scene.cellStep).size).toBe(32);
    expect(scene.cellValue.slice(0, 16)).toEqual(plan.steps.low.slice(0, 16));
  });

  it('shows the tune where its notes start', () => {
    const melodyRow = song.channels.findIndex((channel) => channel.id === 'melody');
    const values = scene.cellValue.slice(melodyRow * 16, melodyRow * 16 + 16);
    expect(values[0]).toBe(1);
    expect(values.every((value) => value === 0 || value === 1)).toBe(true);
  });

  it('keeps every square and line inside the frame', () => {
    for (const [index, x] of scene.cellX.entries()) {
      const y = scene.cellY[index] ?? -1;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + scene.cellSize).toBeLessThanOrEqual(VIDEO_WIDTH);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y + scene.cellSize).toBeLessThanOrEqual(VIDEO_HEIGHT);
    }
    for (const line of scene.texts) {
      expect(line.y).toBeGreaterThan(0);
      expect(line.y).toBeLessThan(VIDEO_HEIGHT);
    }
  });

  it('writes the style, the words and a label for each channel', () => {
    const texts = scene.texts.map((line) => line.text);
    expect(texts).toEqual(expect.arrayContaining(['House', '124 BPM', 'Made of my own sounds']));
    expect(texts).toEqual(
      expect.arrayContaining(['LOW', 'SNAP', 'TICK', 'BASS', 'CHORDS', 'MELODY']),
    );
    expect(scene.texts.find((line) => line.text === 'House')?.isCentered).toBe(true);
  });

  it('colors each style its own way, as #rrggbb', () => {
    const trap = videoScene(song, 'trap', WORDS);
    expect(trap.colors.hit).not.toBe(scene.colors.hit);
    for (const color of [scene.background, ...Object.values(scene.colors)]) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
