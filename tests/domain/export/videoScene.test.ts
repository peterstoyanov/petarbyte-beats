import { describe, expect, it } from '@jest/globals';

import { beatSong, planBeat, REEL_CHANNELS } from '@/domain/beatmaker/makeBeat';
import { GENRE_IDS } from '@/domain/composer/genres';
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
/** A hook is four bars. */
const HOOK_STEPS = 64;

describe('videoSong', () => {
  it('loops the pattern asked for, for at least fifteen seconds', () => {
    const song = videoSong(beat, plan.hookIndex);
    const loopSeconds = HOOK_STEPS * stepSeconds(song.bpm);
    expect(song.arrangement.length * loopSeconds).toBeGreaterThanOrEqual(15);
    expect((song.arrangement.length - 1) * loopSeconds).toBeLessThan(15);
    expect(new Set(song.arrangement)).toEqual(new Set(['drop']));
    expect(song.patterns.map((pattern) => pattern.name)).toEqual(['drop']);
  });

  it('loops the first pattern unless asked for another', () => {
    expect(videoSong(beat).patterns).toEqual([beat.patterns[0]]);
  });

  it('loops a very short beat no more than sixteen times', () => {
    const fast = { ...beat, bpm: 240, patterns: [{ ...beat.patterns[0], bars: 1 }] } as const;
    expect(videoSong(fast).arrangement).toHaveLength(15);
    expect(videoSong({ ...fast, bpm: 1000 }).arrangement).toHaveLength(16);
  });
});

describe('videoScene', () => {
  const song = videoSong(beat, plan.hookIndex);
  const scene = videoScene(song, 'house', WORDS, REEL_CHANNELS);
  const rows = REEL_CHANNELS.length;

  it('is upright full HD, as long as the sound', () => {
    expect([scene.width, scene.height]).toEqual([VIDEO_WIDTH, VIDEO_HEIGHT]);
    expect(VIDEO_HEIGHT / VIDEO_WIDTH).toBeCloseTo(16 / 9);
    const render = renderPlan(song);
    expect(scene.seconds).toBe(render.seconds);
    expect(scene.leadInSeconds).toBe(render.steps[0]?.time);
    expect(scene.playingSeconds).toBeLessThan(scene.seconds);
    expect(scene.loopSteps).toBe(HOOK_STEPS);
  });

  it('has a square for each step of each channel shown, each where it plays', () => {
    expect(scene.cellX).toHaveLength(rows * HOOK_STEPS);
    expect(scene.cellY).toHaveLength(rows * HOOK_STEPS);
    expect(scene.cellStep).toHaveLength(rows * HOOK_STEPS);
    expect(new Set(scene.cellStep).size).toBe(HOOK_STEPS);
    expect(scene.cellValue.slice(0, 16)).toEqual(plan.steps.low.slice(0, 16));
  });

  it('shows every channel when none are named', () => {
    const all = videoScene(song, 'house', WORDS);
    expect(all.cellX).toHaveLength(song.channels.length * HOOK_STEPS);
  });

  it('shows the tune where its notes start', () => {
    const leadRow = REEL_CHANNELS.findIndex((id) => id === 'lead');
    const values = scene.cellValue.slice(leadRow * 16, leadRow * 16 + 16);
    expect(values[0]).toBe(1);
    expect(values.every((value) => value === 0 || value === 1)).toBe(true);
  });

  it('keeps every square and line inside the frame, the grid clear of the caption', () => {
    const caption = scene.texts.at(-1);
    for (const [index, x] of scene.cellX.entries()) {
      const y = scene.cellY[index] ?? -1;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + scene.cellSize).toBeLessThanOrEqual(VIDEO_WIDTH);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y + scene.cellSize).toBeLessThan((caption?.y ?? 0) - (caption?.size ?? 0));
    }
    for (const line of scene.texts) {
      expect(line.y).toBeGreaterThan(0);
      expect(line.y).toBeLessThan(VIDEO_HEIGHT);
    }
  });

  it('writes the style, the words and a label for each channel shown, in order', () => {
    const texts = scene.texts.map((line) => line.text);
    expect(texts).toEqual(expect.arrayContaining(['House', '124 BPM', 'Made of my own sounds']));
    expect(texts.slice(2, 2 + rows)).toEqual(['KICK', 'SNARE', 'HAT', 'BASS', 'LEAD']);
    expect(scene.texts.find((line) => line.text === 'House')?.isCentered).toBe(true);
  });

  it('colors each genre its own way, as #rrggbb', () => {
    const hits = new Set(
      GENRE_IDS.map((style) => videoScene(song, style, WORDS, REEL_CHANNELS).colors.hit),
    );
    expect(hits.size).toBe(GENRE_IDS.length);
    for (const color of [scene.background, ...Object.values(scene.colors)]) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
