import { PALETTE } from '../palette';
import { captionAt, fadeOutAt, type CaptionLine, type CaptionRole } from './captions';
import { FRAME_SIZE, shotAt, type Film, type Picture, type Shot } from './film';
import type { CameraShot, StoreArt } from '../scene/art';

/**
 * The phone the app is shown on: a plain body round the recording, where the sequencer stands in
 * the opening shot, so the cut to it reads as the same place. No maker's phone is drawn, and the
 * recording's status bar is covered, so the film is the app's alone.
 */
const PHONE = {
  centerX: 1360,
  screenHeight: 920,
  /** As a part of the screen's width, the corners of a phone's display. */
  cornerRadius: 0.137,
  bezel: 13,
  body: '#0b0e0d',
  /** The edge catching the light: brighter at the top, where the light comes from. */
  rimTop: 'rgba(255, 255, 255, 0.22)',
  rimBottom: 'rgba(255, 255, 255, 0.04)',
  shadow: { color: 'rgba(0, 0, 0, 0.55)', blur: 90, offsetY: 36 },
  /** The status bar, as a part of the recording's height, and the clear row just under it. */
  statusBar: 0.062,
  clearRow: 0.064,
} as const;
/**
 * Behind the phone: the sequencer's stage, lit as in the opening, with nothing on it, a little
 * darker so the phone comes forward, and drifting slowly closer.
 */
const BACKDROP = { blur: 12, brightness: 0.8, overscan: 1.04, drift: 0.04 } as const;
/** The words, on the left, as the feature graphic sets them, in the app's own typeface. */
const WORDS = {
  left: 160,
  kicker: { size: 26, spacing: '0.3em', top: 404 },
  headline: { size: 92, lineHeight: 1.04, top: 456 },
  footnote: { size: 22, spacing: '0.2em', gap: 52 },
} as const;

type SequencerPicture = Extract<Picture, { kind: 'sequencer' }>;

/** Draws the film's frames onto a canvas of the film's size. */
export type Compositor = {
  /** Draws the frame at a time; a phone's shot needs the recording's frame for that time. */
  readonly draw: (time: number, screen?: CanvasImageSource) => void;
};

export const createCompositor = ({
  canvas,
  art,
  artCanvas,
  film,
  font,
}: {
  readonly canvas: HTMLCanvasElement;
  readonly art: StoreArt;
  /** The canvas the art draws on. */
  readonly artCanvas: HTMLCanvasElement;
  readonly film: Film;
  readonly font: string;
}): Compositor => {
  const context = canvas.getContext('2d', { alpha: false });
  if (context === null) throw new Error('The film has no canvas to draw on.');
  context.imageSmoothingQuality = 'high';
  const backdrop = drawBackdrop(art, artCanvas, film);
  const phoneShots = film.shots.filter((shot) => shot.picture.kind === 'phone');
  const phoneTime = {
    start: phoneShots[0]?.start ?? 0,
    end: phoneShots.at(-1)?.end ?? film.seconds,
  };

  const drawSequencer = (sequencer: SequencerPicture, shot: Shot, time: number) => {
    const progress = easeInOut((time - shot.start) / (shot.end - shot.start));
    const sceneTime = sequencer.plays ? shot.songFrom + (time - shot.start) : art.heroTime;
    art.renderAt(sceneTime, between(sequencer.from, sequencer.to, progress));
    context.drawImage(artCanvas, 0, 0, FRAME_SIZE.width, FRAME_SIZE.height);
  };

  const drawPhone = (time: number, screen: CanvasImageSource) => {
    const drift =
      1 + BACKDROP.drift * ((time - phoneTime.start) / (phoneTime.end - phoneTime.start));
    drawCentered(context, backdrop, BACKDROP.overscan * drift);
    drawPhoneWith(context, screen);
  };

  const draw = (time: number, screen?: CanvasImageSource) => {
    const shot = shotAt(film, time);
    if (shot.picture.kind === 'sequencer') drawSequencer(shot.picture, shot, time);
    else if (screen === undefined) throw new Error('A phone shot was drawn without its recording.');
    else drawPhone(time, screen);
    captionAt(film, time).forEach((line) => drawLine(context, line, font));
    const left = fadeOutAt(film, time);
    if (left < 1) {
      context.fillStyle = `rgba(0, 0, 0, ${1 - left})`;
      context.fillRect(0, 0, FRAME_SIZE.width, FRAME_SIZE.height);
    }
  };

  return { draw };
};

/** The phone shots' backdrop, drawn once: the closing's stage, empty, softened and dimmed. */
const drawBackdrop = (art: StoreArt, artCanvas: HTMLCanvasElement, film: Film) => {
  const closing = film.shots.at(-1)?.picture;
  if (closing?.kind !== 'sequencer') throw new Error('The film must close on the sequencer.');
  art.renderStage(closing.from);
  const backdrop = document.createElement('canvas');
  backdrop.width = FRAME_SIZE.width;
  backdrop.height = FRAME_SIZE.height;
  const context = backdrop.getContext('2d');
  if (context === null) throw new Error('The backdrop has no canvas to draw on.');
  context.imageSmoothingQuality = 'high';
  context.filter = `blur(${BACKDROP.blur}px) brightness(${BACKDROP.brightness})`;
  // Drawn larger than the frame, so the blur's soft edges fall outside it.
  drawCentered(context, artCanvas, BACKDROP.overscan);
  return backdrop;
};

const drawCentered = (
  context: CanvasRenderingContext2D,
  image: CanvasImageSource & { width: number; height: number },
  scale: number,
) => {
  const width = FRAME_SIZE.width * scale;
  const height = FRAME_SIZE.height * scale;
  context.drawImage(
    image,
    (FRAME_SIZE.width - width) / 2,
    (FRAME_SIZE.height - height) / 2,
    width,
    height,
  );
};

/** The phone's body, its shadow and edge, and the recording on its screen. */
const drawPhoneWith = (context: CanvasRenderingContext2D, screen: CanvasImageSource) => {
  const { width: sourceWidth, height: sourceHeight } = sizeOf(screen);
  const height = PHONE.screenHeight;
  const width = (height * sourceWidth) / sourceHeight;
  const x = PHONE.centerX - width / 2;
  const y = (FRAME_SIZE.height - height) / 2;
  const radius = width * PHONE.cornerRadius;
  const body = {
    x: x - PHONE.bezel,
    y: y - PHONE.bezel,
    width: width + 2 * PHONE.bezel,
    height: height + 2 * PHONE.bezel,
    radius: radius + PHONE.bezel,
  };

  context.save();
  context.shadowColor = PHONE.shadow.color;
  context.shadowBlur = PHONE.shadow.blur;
  context.shadowOffsetY = PHONE.shadow.offsetY;
  context.fillStyle = PHONE.body;
  roundedRect(context, body);
  context.fill();
  context.restore();

  const rim = context.createLinearGradient(0, body.y, 0, body.y + body.height);
  rim.addColorStop(0, PHONE.rimTop);
  rim.addColorStop(1, PHONE.rimBottom);
  context.strokeStyle = rim;
  context.lineWidth = 1.5;
  roundedRect(context, {
    ...body,
    x: body.x + 0.75,
    y: body.y + 0.75,
    width: body.width - 1.5,
    height: body.height - 1.5,
  });
  context.stroke();

  context.save();
  roundedRect(context, { x, y, width, height, radius });
  context.clip();
  context.drawImage(screen, x, y, width, height);
  // The status bar is covered with the clear row under it, stretched up.
  const clearRow = Math.round(sourceHeight * PHONE.clearRow);
  context.drawImage(screen, 0, clearRow, sourceWidth, 1, x, y, width, height * PHONE.statusBar);
  context.restore();
};

const roundedRect = (
  context: CanvasRenderingContext2D,
  box: { x: number; y: number; width: number; height: number; radius: number },
) => {
  context.beginPath();
  context.roundRect(box.x, box.y, box.width, box.height, box.radius);
};

const sizeOf = (image: CanvasImageSource): { width: number; height: number } => {
  if (image instanceof HTMLCanvasElement || image instanceof HTMLImageElement) return image;
  throw new Error('A recording frame comes as a canvas.');
};

const STYLE_OF: Readonly<Record<CaptionRole, { color: string; alpha: number }>> = {
  kicker: { color: PALETTE.kicker, alpha: 1 },
  headline: { color: PALETTE.headline, alpha: 1 },
  footnote: { color: PALETTE.kicker, alpha: 0.85 },
};

const drawLine = (context: CanvasRenderingContext2D, line: CaptionLine, font: string) => {
  if (line.opacity <= 0) return;
  const style = STYLE_OF[line.role];
  context.save();
  context.globalAlpha = line.opacity * style.alpha;
  context.fillStyle = style.color;
  context.textBaseline = 'top';
  const headlineLineHeight = WORDS.headline.size * WORDS.headline.lineHeight;
  if (line.role === 'kicker') {
    context.font = `${WORDS.kicker.size}px "${font}"`;
    context.letterSpacing = WORDS.kicker.spacing;
    context.fillText(line.text, WORDS.left, WORDS.kicker.top + line.drop);
  } else if (line.role === 'headline') {
    context.font = `${WORDS.headline.size}px "${font}"`;
    const top = WORDS.headline.top + (line.row - 1) * headlineLineHeight;
    context.fillText(line.text, WORDS.left, top + line.drop);
  } else {
    context.font = `${WORDS.footnote.size}px "${font}"`;
    context.letterSpacing = WORDS.footnote.spacing;
    const top = WORDS.headline.top + 2 * headlineLineHeight + WORDS.footnote.gap;
    context.fillText(line.text, WORDS.left, top + line.drop);
  }
  context.restore();
};

/** A camera shot part of the way from one to another. */
const between = (from: CameraShot, to: CameraShot, progress: number): CameraShot => {
  const mix = (a: number, b: number) => a + (b - a) * progress;
  const mixAll = (a: readonly [number, number, number], b: readonly [number, number, number]) =>
    [mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2])] as const;
  return {
    fov: mix(from.fov, to.fov),
    position: mixAll(from.position, to.position),
    target: mixAll(from.target, to.target),
    filmOffset: mix(from.filmOffset, to.filmOffset),
  };
};

/** Slow out of a start and slow into an end, as a camera on a dolly moves. */
const easeInOut = (progress: number): number => (1 - Math.cos(Math.PI * clamp(progress))) / 2;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
