import { PALETTE } from '../palette';
import { CLIPS, type ClipName } from './clips';
import { createCompositor, type Compositor } from './compositor';
import { createEncoder } from './encoder';
import {
  FRAME_SIZE,
  FRAMES_PER_SECOND,
  loopBars,
  barSeconds,
  planFilm,
  shotAt,
  type Film,
  type Shot,
} from './film';
import { loadFilmSongs, stepTimingOf } from './filmSongs';
import { openFootage, type Footage } from './footage';
import { placeInRecording, recordingTimeAt } from './playheadSync';
import { renderSoundtrack } from './soundtrack';
import { createArt } from '../scene/art';

/** The app's own typeface, served by the video script beside the page. */
const FONT = 'Share Tech Mono';
/**
 * A frame of the recording is asked for this much after the moment it should show, so a frame that
 * starts exactly then is the one given.
 */
const FRAME_LEEWAY_SECONDS = 0.001;

declare global {
  // Adding to the browser's own Window type is done with an interface; a type cannot merge.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    /** Set by the video script, to show how far the film has come. */
    reportProgress?: (message: string) => Promise<void>;
  }
}

/**
 * Makes the promo video in the page: reads the app's recordings and lines each up with its song,
 * renders the songs as the app does, draws every frame and encodes them with the sound into an MP4,
 * which it hands to the script that opened the page. Opened with ?stills=1.5,12 it draws only the
 * frames at those times, as PNGs, to look at.
 */
const start = async () => {
  await document.fonts.load(`64px "${FONT}"`);
  const songs = loadFilmSongs();
  const film = planFilm(songs);
  await report('Reading the recordings');
  const footage = await openRecordings(film, songs);

  const artCanvas = document.createElement('canvas');
  const art = await createArt({ canvas: artCanvas, ...FRAME_SIZE, font: FONT, isCapture: true });
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_SIZE.width;
  canvas.height = FRAME_SIZE.height;
  document.body.append(canvas);
  const compositor = createCompositor({ canvas, art, artCanvas, film, font: FONT });

  const placements = placeShots(film, footage, songs);
  const stills = new URLSearchParams(window.location.search).get('stills');
  if (stills === null) await makeFilm({ film, songs, placements, compositor, canvas });
  else {
    const times = stills.split(',').map(Number);
    await drawStills({ times, film, placements, compositor, canvas });
  }
  document.body.dataset.ready = 'true';
};

type Songs = ReturnType<typeof loadFilmSongs>;

/** Every recording the film shows, each lined up with its song. */
const openRecordings = async (film: Film, songs: Songs) => {
  const names = [
    ...new Set(
      film.shots.flatMap((shot) => (shot.picture.kind === 'phone' ? [shot.picture.clip] : [])),
    ),
  ];
  const opened = await Promise.all(
    names.map(async (name) => {
      const clip = CLIPS[name];
      const timing = stepTimingOf(songs[clip.song]);
      return [name, await openFootage({ url: `/footage/${name}.mov`, clip, timing })] as const;
    }),
  );
  return new Map<ClipName, Footage>(opened);
};

/** The times of the frames the film shows in a shot: from the first at or after its start. */
const frameTimesOf = (shot: Shot): number[] => {
  const first = firstFrameFrom(shot.start);
  const end = firstFrameFrom(shot.end);
  return Array.from({ length: end - first }, (_, index) => (first + index) / FRAMES_PER_SECOND);
};

/** A cut at 5 s is 150 frames in, though 5 times 30 may come out a hair over. */
const FRAME_ROUNDING = 1e-6;
const firstFrameFrom = (time: number) => Math.ceil(time * FRAMES_PER_SECOND - FRAME_ROUNDING);

/** A phone's shots in a row that show one recording: it plays on through them, uncut. */
const runsOfRecordings = (film: Film): Shot[][] =>
  film.shots.reduce<Shot[][]>((runs, shot) => {
    if (shot.picture.kind !== 'phone') return runs;
    const run = runs.at(-1);
    const last = run?.at(-1);
    const continues =
      last !== undefined &&
      last.end === shot.start &&
      last.picture.kind === 'phone' &&
      last.picture.clip === shot.picture.clip;
    if (run !== undefined && continues) run.push(shot);
    else runs.push([shot]);
    return runs;
  }, []);

/**
 * Where each phone shot starts in its recording, as the song's time there: each run of shots of a
 * recording is placed as one stretch of it.
 */
const placeShots = (film: Film, footage: ReadonlyMap<ClipName, Footage>, songs: Songs) => {
  const placed = new Map<Shot, { readonly recording: Footage; readonly songStart: number }>();
  for (const run of runsOfRecordings(film)) {
    const [first] = run;
    const last = run.at(-1);
    if (first?.picture.kind !== 'phone' || last === undefined) continue;
    const recording = footage.get(first.picture.clip);
    if (recording === undefined) throw new Error(`${first.picture.clip} was not read.`);
    const song = songs[CLIPS[first.picture.clip].song];
    const runStart = placeInRecording({
      sync: recording.sync,
      songFrom: first.songFrom,
      seconds: last.end - first.start,
      loopSeconds: loopBars(song) * barSeconds(song),
      recordingSeconds: recording.seconds,
    });
    run.forEach((shot) => {
      placed.set(shot, { recording, songStart: runStart + shot.songFrom - first.songFrom });
    });
  }
  return placed;
};

type Placements = ReturnType<typeof placeShots>;

/** The recording's frames for a shot's frames, or none for the sequencer. */
const screensFor = (shot: Shot, times: readonly number[], placements: Placements) => {
  const placement = placements.get(shot);
  if (placement === undefined) return undefined;
  const { recording, songStart } = placement;
  return recording.framesAt(
    times.map(
      (time) =>
        recordingTimeAt(recording.sync, songStart + time - shot.start) + FRAME_LEEWAY_SECONDS,
    ),
  );
};

/** Draws, encodes and hands over the whole film, with its sound. */
const makeFilm = async ({
  film,
  songs,
  placements,
  compositor,
  canvas,
}: {
  readonly film: Film;
  readonly songs: Songs;
  readonly placements: Placements;
  readonly compositor: Compositor;
  readonly canvas: HTMLCanvasElement;
}) => {
  await report('Rendering the songs');
  const sound = await renderSoundtrack(film, songs);
  const encoder = await createEncoder(canvas);
  for (const shot of film.shots) {
    const times = frameTimesOf(shot);
    const screens = screensFor(shot, times, placements);
    for (const time of times) {
      const screen =
        screens === undefined ? undefined : ((await screens.next()).value ?? undefined);
      compositor.draw(time, screen);
      await encoder.addFrame(time);
    }
    await report(`Drew the film to ${shot.end.toFixed(1)} s`);
  }
  const bytes = await encoder.finish(sound);
  await upload('/out/promo.mp4', new Blob([bytes], { type: 'video/mp4' }));
};

/** Draws the frames at some times and hands them over as PNGs. */
const drawStills = async ({
  times,
  film,
  placements,
  compositor,
  canvas,
}: {
  readonly times: readonly number[];
  readonly film: Film;
  readonly placements: Placements;
  readonly compositor: Compositor;
  readonly canvas: HTMLCanvasElement;
}) => {
  for (const time of times) {
    const shot = shotAt(film, time);
    const screens = screensFor(shot, [time], placements);
    const screen = screens === undefined ? undefined : ((await screens.next()).value ?? undefined);
    compositor.draw(time, screen);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (png === null) throw new Error(`The frame at ${time} s did not encode.`);
    await upload(`/out/stills/${time.toFixed(2)}.png`, png);
  }
};

const upload = async (path: string, body: Blob) => {
  const response = await fetch(path, { method: 'PUT', body });
  if (!response.ok) throw new Error(`${path} was not taken: ${response.status}.`);
};

const report = async (message: string) => {
  await window.reportProgress?.(message);
};

// The page's colours are the palette's, as the store art's are.
document.documentElement.style.setProperty('--backdrop', PALETTE.backdrop);
start().catch((error: unknown) => {
  document.body.dataset.failed =
    error instanceof Error ? (error.stack ?? error.message) : String(error);
});
