import { ALL_FORMATS, CanvasSink, Input, UrlSource, type InputVideoTrack } from 'mediabunny';

import type { Clip, Region } from './clips';
import {
  syncPlayhead,
  type Brightness,
  type Change,
  type PlayheadSync,
  type StepTiming,
} from './playheadSync';

/**
 * The recording is read at a third of its size to follow the playhead: enough to see every step
 * change, and a third of the work per frame.
 */
const READING_SCALE = 1 / 3;
/** A pixel counts as changed when its red, green and blue together move this far, of 765. */
const CHANGED_PIXEL = 60;
/** How a pixel's red, green and blue add up to how bright it looks, as sRGB weighs them. */
const LUMA = { red: 0.2126, green: 0.7152, blue: 0.0722 } as const;
const CHANNEL_MAX = 255;
const RGBA = 4;

/** A recording of the app, lined up with its song, ready to give the frames the film shows. */
export type Footage = {
  readonly seconds: number;
  readonly sync: PlayheadSync;
  /** The frames showing at these times of the recording, in order, at full size. */
  readonly framesAt: (times: readonly number[]) => AsyncGenerator<HTMLCanvasElement>;
};

/** Opens a recording and lines it up with its song, from how the playhead moves in it. */
export const openFootage = async ({
  url,
  clip,
  timing,
}: {
  readonly url: string;
  readonly clip: Clip;
  readonly timing: StepTiming;
}): Promise<Footage> => {
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(url) });
  const track = await input.getPrimaryVideoTrack();
  if (track === null) throw new Error(`${url} has no picture.`);
  const { changes, brightness } = await readPlayhead(track, clip);
  const sync = syncPlayhead({
    changes,
    timing,
    firstStep: clip.firstStep.kind === 'wrap' ? { kind: 'wrap' } : { kind: 'lights', brightness },
  });
  const fullSize = new CanvasSink(track, {
    width: track.displayWidth,
    height: track.displayHeight,
    fit: 'fill',
  });
  return {
    seconds: await track.computeDuration(),
    sync,
    framesAt: async function* (times) {
      for await (const frame of fullSize.canvasesAtTimestamps(times)) {
        if (frame === null) throw new Error(`${url} has no frame at a time the film asks for.`);
        if (!(frame.canvas instanceof HTMLCanvasElement)) throw new Error('A frame is offscreen.');
        yield frame.canvas;
      }
    },
  };
};

/**
 * Every change in the playhead's part of the recording, frame by frame, and how brightly the
 * first step's light is lit, where it has one.
 */
const readPlayhead = async (track: InputVideoTrack, clip: Clip) => {
  const width = Math.round(track.displayWidth * READING_SCALE);
  const height = Math.round(track.displayHeight * READING_SCALE);
  const reader = new CanvasSink(track, { width, height, fit: 'fill' });
  const playhead = pixelsOf(clip.playhead, width, height);
  const light = clip.firstStep.kind === 'lights' ? clip.firstStep.region : undefined;
  const lightPixels = light === undefined ? undefined : pixelsOf(light, width, height);
  const changes: Change[] = [];
  const brightness: Brightness[] = [];
  let before: Uint8ClampedArray | undefined;
  for await (const { canvas, timestamp } of reader.canvases()) {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!(context instanceof CanvasRenderingContext2D)) throw new Error('A frame cannot be read.');
    const pixels = context.getImageData(playhead.x, playhead.y, playhead.width, playhead.height);
    const center = changedCenter(pixels.data, before, playhead.width);
    if (center !== undefined) changes.push({ time: timestamp, center });
    before = pixels.data;
    if (lightPixels !== undefined) {
      const lit = context.getImageData(
        lightPixels.x,
        lightPixels.y,
        lightPixels.width,
        lightPixels.height,
      );
      brightness.push({ time: timestamp, level: meanBrightness(lit.data) });
    }
  }
  return { changes, brightness };
};

/** A part of the screen in pixels of a frame of this size. */
const pixelsOf = (region: Region, width: number, height: number) => ({
  x: Math.round(region.left * width),
  y: Math.round(region.top * height),
  width: Math.round(region.width * width),
  height: Math.round(region.height * height),
});

/** Across the width, from 0 to 1, the middle of the pixels that changed; none if none did. */
const changedCenter = (
  pixels: Uint8ClampedArray,
  before: Uint8ClampedArray | undefined,
  width: number,
): number | undefined => {
  if (before === undefined) return undefined;
  let count = 0;
  let across = 0;
  for (let index = 0; index < pixels.length; index += RGBA) {
    const moved =
      Math.abs((pixels[index] ?? 0) - (before[index] ?? 0)) +
      Math.abs((pixels[index + 1] ?? 0) - (before[index + 1] ?? 0)) +
      Math.abs((pixels[index + 2] ?? 0) - (before[index + 2] ?? 0));
    if (moved > CHANGED_PIXEL) {
      count++;
      across += (index / RGBA) % width;
    }
  }
  return count === 0 ? undefined : across / count / width;
};

const meanBrightness = (pixels: Uint8ClampedArray): number => {
  let sum = 0;
  for (let index = 0; index < pixels.length; index += RGBA) {
    sum +=
      LUMA.red * (pixels[index] ?? 0) +
      LUMA.green * (pixels[index + 1] ?? 0) +
      LUMA.blue * (pixels[index + 2] ?? 0);
  }
  return sum / (pixels.length / RGBA) / CHANNEL_MAX;
};
