import type { GenreId } from '@/domain/composer/genres';
import type { ChannelId } from '@/domain/song/ids';
import { stepCount, STEPS_PER_BAR, type Steps } from '@/domain/song/limits';
import { editedPattern, stepSeconds } from '@/domain/song/timing';
import type { Channel, Pattern, Song } from '@/domain/song/types';

import { renderPlan } from './renderPlan';

/** Upright, as reels and short videos are: 9 wide by 16 high, at full HD. */
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
const FRAMES_PER_SECOND = 30;
/** A video plays the loop as often as it takes to last at least this long. */
const LEAST_SECONDS = 15;
/** The most times the loop plays, however short it is. */
const MOST_LOOPS = 16;

/** A line of text, drawn the same every frame. */
export type VideoText = {
  readonly text: string;
  /** Where the line starts, or its middle when centered, in pixels from the left. */
  readonly x: number;
  /** Where the line's baseline sits, in pixels from the top. */
  readonly y: number;
  readonly size: number;
  readonly color: string;
  readonly isBold: boolean;
  readonly isCentered: boolean;
};

/**
 * Everything a frame of the video draws, worked out here so the code that encodes it on the phone
 * only paints: a background and lines of text, the same in every frame, and a square for each step
 * of each channel, lit while the step plays. Colors are written #rrggbb.
 */
export type VideoScene = {
  readonly width: number;
  readonly height: number;
  readonly framesPerSecond: number;
  /** How long the video lasts, as long as its sound. */
  readonly seconds: number;
  /** When the first step sounds. */
  readonly leadInSeconds: number;
  readonly stepSeconds: number;
  /** How many steps the loop has: the step playing is counted within it. */
  readonly loopSteps: number;
  /** How long steps play for; after, the sound rings out and no step is lit. */
  readonly playingSeconds: number;
  readonly background: string;
  readonly texts: readonly VideoText[];
  /** The squares, one for each step of each channel, as lists of the same length. */
  readonly cellX: readonly number[];
  readonly cellY: readonly number[];
  /** Which step of the loop each square is. */
  readonly cellStep: readonly number[];
  /** 0 for a rest, 1 for a hit and 2 for a loud hit. */
  readonly cellValue: readonly number[];
  readonly cellSize: number;
  readonly colors: VideoColors;
};

type VideoColors = {
  readonly rest: string;
  /** A rest while its step plays. */
  readonly restPlaying: string;
  readonly hit: string;
  readonly loudHit: string;
  /** A hit while its step plays. */
  readonly hitPlaying: string;
};

type Palette = {
  readonly background: string;
  readonly hit: string;
  /** A loud hit: the hit's color, brighter. */
  readonly loudHit: string;
};

/** Each genre looks like itself: a dark ground and one color that glows. */
const PALETTES = {
  boomBap: { background: '#120d08', hit: '#d98b1f', loudHit: '#ffc56b' },
  trap: { background: '#0b0716', hit: '#9447f0', loudHit: '#cf9cff' },
  drill: { background: '#080a10', hit: '#8d9ab8', loudHit: '#dfe7ff' },
  lofi: { background: '#0e1210', hit: '#5fae74', loudHit: '#b5efc3' },
  phonk: { background: '#14060d', hit: '#d6246e', loudHit: '#ff8fbe' },
  rnb: { background: '#140a0d', hit: '#d9748f', loudHit: '#ffc2d2' },
  reggaeton: { background: '#160807', hit: '#e0402a', loudHit: '#ff9a85' },
  afrobeats: { background: '#141002', hit: '#f2b705', loudHit: '#ffe07a' },
  amapiano: { background: '#04120f', hit: '#2bb5a0', loudHit: '#8ff0e0' },
  dancehall: { background: '#150a03', hit: '#ff7a1a', loudHit: '#ffc08a' },
  bossaNova: { background: '#130d09', hit: '#e6a07c', loudHit: '#ffd5bd' },
  reggae: { background: '#061206', hit: '#45a845', loudHit: '#a8f0a0' },
  house: { background: '#04121a', hit: '#14a9d6', loudHit: '#7fe6ff' },
  techno: { background: '#0a0a0c', hit: '#b8bcc4', loudHit: '#f2f4f8' },
  trance: { background: '#050a1a', hit: '#3d7bff', loudHit: '#a8c4ff' },
  drumAndBass: { background: '#101002', hit: '#d4d000', loudHit: '#fbff7a' },
  dubstep: { background: '#071203', hit: '#6fe02a', loudHit: '#c4ff9a' },
  ukGarage: { background: '#0e0816', hit: '#b07cff', loudHit: '#dcc4ff' },
  futureBass: { background: '#04101a', hit: '#5cc8ff', loudHit: '#c2ecff' },
  synthwave: { background: '#14041a', hit: '#ff2fa0', loudHit: '#ff9fd6' },
  chiptune: { background: '#031208', hit: '#38e07b', loudHit: '#a6ffc8' },
  pop: { background: '#160810', hit: '#ff5c9d', loudHit: '#ffb3d1' },
  disco: { background: '#141003', hit: '#ffc22e', loudHit: '#ffe7a3' },
  rock: { background: '#140605', hit: '#d93a2b', loudHit: '#ff9d92' },
  jazz: { background: '#120e08', hit: '#c9a46a', loudHit: '#f1dbb5' },
  cinematic: { background: '#070a16', hit: '#6c8cff', loudHit: '#c3d0ff' },
} as const satisfies Record<GenreId, Palette>;

const LIGHT = '#ffffff';
const MUTED = '#9a9aa8';
const REST = '#22222c';
const REST_PLAYING = '#3a3a48';

const MARGIN = 60;
const LABEL_WIDTH = 170;
const CELL_GAP = 8;
const ROW_GAP = 12;
const BAR_GAP = 64;
const TITLE_SIZE = 144;
const SUBTITLE_SIZE = 52;
/** How far a line's baseline sits under the top of its line, as a share of its size. */
const BASELINE_SHARE = 0.8;
const TITLE_TO_SUBTITLE = 36;
const SUBTITLE_TO_GRID = 110;
const LABEL_SIZE = 30;
const CAPTION = { y: 1800, size: 40 } as const;

type SceneWords = {
  /** Large, at the top: the style. */
  readonly title: string;
  /** Under it: the tempo and the key. */
  readonly subtitle: string;
  /** At the bottom. */
  readonly caption: string;
};

/**
 * The song as a video plays it: one of its patterns, the first unless another is given, looped as
 * often as it takes to last a short video, with the tail the sound rings out over.
 */
export const videoSong = (song: Song, patternIndex = 0): Song => {
  const pattern = editedPattern(song, patternIndex);
  const loopSeconds = stepCount(pattern.bars) * stepSeconds(song.bpm);
  const loops = Math.min(MOST_LOOPS, Math.ceil(LEAST_SECONDS / loopSeconds));
  return {
    ...song,
    patterns: [pattern],
    arrangement: Array.from({ length: loops }, () => pattern.name),
  };
};

/**
 * The scene of a video of the song as videoSong plays it: the style and the tempo at the top, a
 * row of steps for each channel shown, one bar under another, lit as the beat plays, and a
 * caption. Every channel is shown unless some are named, which are shown in the order named.
 */
export const videoScene = (
  song: Song,
  style: GenreId,
  words: SceneWords,
  shown?: readonly ChannelId[],
): VideoScene => {
  const [pattern] = song.patterns;
  const plan = renderPlan(song);
  const loopSteps = stepCount(pattern.bars);
  const stepLength = stepSeconds(song.bpm);
  const palette = PALETTES[style];
  const channels =
    shown === undefined
      ? song.channels
      : shown.flatMap((id) => song.channels.filter((channel) => channel.id === id));
  const rows = channels.map((channel) => ({
    label: channel.id.toUpperCase(),
    values: rowOf(channel, pattern),
  }));

  const gridWidth = VIDEO_WIDTH - 2 * MARGIN - LABEL_WIDTH;
  const cellSize = (gridWidth - (STEPS_PER_BAR - 1) * CELL_GAP) / STEPS_PER_BAR;
  const barHeight = rows.length * (cellSize + ROW_GAP) - ROW_GAP;
  const gridHeight = pattern.bars * (barHeight + BAR_GAP) - BAR_GAP;
  // The title, the subtitle and the grid together sit in the middle of the frame.
  const contentHeight =
    TITLE_SIZE + TITLE_TO_SUBTITLE + SUBTITLE_SIZE + SUBTITLE_TO_GRID + gridHeight;
  const titleTop = (VIDEO_HEIGHT - contentHeight) / 2;
  const subtitleTop = titleTop + TITLE_SIZE + TITLE_TO_SUBTITLE;
  const gridTop = subtitleTop + SUBTITLE_SIZE + SUBTITLE_TO_GRID;
  const cells = {
    x: [] as number[],
    y: [] as number[],
    step: [] as number[],
    value: [] as number[],
  };
  const labels: VideoText[] = [];
  for (let bar = 0; bar < pattern.bars; bar++) {
    const barTop = gridTop + bar * (barHeight + BAR_GAP);
    for (const [index, { label, values }] of rows.entries()) {
      const rowTop = barTop + index * (cellSize + ROW_GAP);
      labels.push(text(label, MARGIN, rowTop + cellSize * 0.72, LABEL_SIZE, MUTED, true));
      for (let column = 0; column < STEPS_PER_BAR; column++) {
        const step = bar * STEPS_PER_BAR + column;
        cells.x.push(MARGIN + LABEL_WIDTH + column * (cellSize + CELL_GAP));
        cells.y.push(rowTop);
        cells.step.push(step);
        cells.value.push(values[step] ?? 0);
      }
    }
  }

  return {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    framesPerSecond: FRAMES_PER_SECOND,
    seconds: plan.seconds,
    leadInSeconds: plan.steps[0]?.time ?? 0,
    stepSeconds: stepLength,
    loopSteps,
    playingSeconds: plan.steps.length * stepLength,
    background: palette.background,
    texts: [
      centered(words.title, titleTop + TITLE_SIZE * BASELINE_SHARE, TITLE_SIZE, palette.loudHit),
      centered(words.subtitle, subtitleTop + SUBTITLE_SIZE * BASELINE_SHARE, SUBTITLE_SIZE, LIGHT),
      ...labels,
      centered(words.caption, CAPTION.y, CAPTION.size, MUTED),
    ],
    cellX: cells.x,
    cellY: cells.y,
    cellStep: cells.step,
    cellValue: cells.value,
    cellSize,
    colors: {
      rest: REST,
      restPlaying: REST_PLAYING,
      hit: palette.hit,
      loudHit: palette.loudHit,
      hitPlaying: LIGHT,
    },
  };
};

/** What a channel plays at each step: its hits, or for an instrument where its notes start. */
const rowOf = (channel: Channel, pattern: Pattern): number[] => {
  const steps = stepCount(pattern.bars);
  if (channel.kind === 'drum') return [...(pattern.hits[channel.id] ?? [])];
  const starts = new Set<Steps>((pattern.notes[channel.id] ?? []).map((note) => note.step));
  return Array.from({ length: steps }, (_, step) => (starts.has(step) ? 1 : 0));
};

const text = (
  words: string,
  x: number,
  y: number,
  size: number,
  color: string,
  isBold: boolean,
): VideoText => ({ text: words, x, y, size, color, isBold, isCentered: false });

const centered = (words: string, y: number, size: number, color: string): VideoText => ({
  ...text(words, VIDEO_WIDTH / 2, y, size, color, true),
  isCentered: true,
});
