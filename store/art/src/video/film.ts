import { STEPS_PER_BAR } from '@/domain/song/limits';
import { stepSeconds } from '@/domain/song/timing';
import type { Song } from '@/domain/song/types';

import type { ClipName, FilmSong } from './clips';
import type { CameraShot } from '../scene/art';

/** The film's frame rate and size: 1080p at 30, as YouTube, where Google Play plays it, takes. */
export const FRAMES_PER_SECOND = 30;
export const FRAME_SIZE = { width: 1920, height: 1080 } as const;
/**
 * Inside the 30 seconds Google Play plays on its own, muted, so the whole film is seen, and short
 * enough that the app itself fills four fifths of it, as Google Play recommends.
 */
export const FILM_SECONDS = 29.5;
/** The picture and the sound fade out together over the film's last moment. */
export const FADE_OUT_SECONDS = 0.8;
/** The last downbeat needs at least this long to ring out before the film ends. */
const SHORTEST_RING_OUT = 2;

/** What is on screen: the sequencer in 3D, or the app on a phone. */
export type Picture =
  | {
      readonly kind: 'sequencer';
      /** The camera moves from one shot to the other through the shot, slowing in and out. */
      readonly from: CameraShot;
      readonly to: CameraShot;
      /** Plays the beat the app opens on, in time with it, or holds still on its own still. */
      readonly plays: boolean;
    }
  | { readonly kind: 'phone'; readonly clip: ClipName };

/** The words beside the picture: a small line over two large ones, and a small one under them. */
export type Caption = {
  readonly kicker: string;
  readonly headline: readonly [string, string];
  readonly footnote?: string;
};

/** A part of the film: a picture for some bars of a song, and what it says. */
type Scene = {
  readonly picture: Picture;
  readonly song: FilmSong;
  readonly bars: number;
  readonly caption: Caption;
};

export type Shot = Omit<Scene, 'bars'> & {
  readonly start: number;
  readonly end: number;
  /** How far into its song the shot starts, in seconds. */
  readonly songFrom: number;
};

/** A song as the film plays it: from its start, for some bars. */
export type SongPart = {
  readonly song: FilmSong;
  readonly start: number;
  readonly bars: number;
  /** The film's last song ends on the first step after its bars, left to ring out. */
  readonly endsOnDownbeat: boolean;
};

export type Film = {
  readonly seconds: number;
  readonly shots: readonly Shot[];
  readonly songs: readonly SongPart[];
  /** When the last song lands on the downbeat it ends on, and the closing shot starts. */
  readonly finalDownbeat: number;
};

/**
 * The opening and closing shots: the sequencer as the feature graphic shows it, framed for 16:9 and
 * the words on the left. The opening pushes in through its bar; the closing comes in closer still.
 */
const WIDE: CameraShot = {
  fov: 21,
  position: [17.87, 21.75, 43.14],
  target: [5, 0, 0],
  filmOffset: -6.6,
};
const CLOSE: CameraShot = {
  fov: 21,
  position: [16.84, 20.01, 39.69],
  target: [5, 0, 0],
  filmOffset: -7.2,
};
const CLOSER: CameraShot = {
  fov: 21,
  position: [16.33, 19.14, 37.96],
  target: [5, 0, 0],
  filmOffset: -7.5,
};

const phone = (clip: ClipName): Picture => ({ kind: 'phone', clip });
/** The film's promise, said as it opens and again as it closes, in the app's own words. */
const MAKE_A_BEAT: Caption = {
  kicker: 'PETARBYTE BEATS',
  headline: ['Make a beat.', 'Read it as code.'],
};
const SIX_LANGUAGES: Caption['headline'] = ['One beat,', 'six languages.'];

/**
 * The film, bar by bar. It opens on the sequencer playing the beat the app opens on and cuts, a bar
 * in, to the app's first screen playing it as code. A song from the library follows on the studio's
 * grid, in three of the six languages and on the grid again, and the film closes on the sequencer
 * as the song lands. Every cut falls on a downbeat, and every word is true of the app.
 */
const STORYBOARD: readonly Scene[] = [
  {
    picture: { kind: 'sequencer', from: WIDE, to: CLOSE, plays: true },
    song: 'overture',
    bars: 1,
    caption: MAKE_A_BEAT,
  },
  // The opening's words stay a bar into the app, long enough to be read.
  { picture: phone('firstLaunch'), song: 'overture', bars: 1, caption: MAKE_A_BEAT },
  {
    picture: phone('firstLaunch'),
    song: 'overture',
    bars: 2,
    caption: { kicker: 'ONE CHARACTER PER STEP', headline: ['x is a hit.', '. is a rest.'] },
  },
  {
    picture: phone('grid'),
    song: 'boom-bap',
    bars: 2,
    caption: { kicker: 'THE STUDIO', headline: ['Tap the steps.', 'Hear them at once.'] },
  },
  {
    picture: phone('codeCsharp'),
    song: 'boom-bap',
    bars: 1,
    caption: { kicker: 'C#', headline: SIX_LANGUAGES },
  },
  {
    picture: phone('codePython'),
    song: 'boom-bap',
    bars: 1,
    caption: { kicker: 'PYTHON', headline: SIX_LANGUAGES },
  },
  {
    picture: phone('codeCpp'),
    song: 'boom-bap',
    bars: 1,
    caption: { kicker: 'C++', headline: SIX_LANGUAGES },
  },
  {
    picture: phone('grid'),
    song: 'boom-bap',
    bars: 1,
    caption: { kicker: 'DRAW OR TYPE', headline: ['Grid and code', 'stay in sync.'] },
  },
];

/** Held from the final downbeat to the end, with what the app says it is not on its first screen. */
const CLOSING: Pick<Scene, 'picture' | 'caption'> = {
  picture: { kind: 'sequencer', from: CLOSE, to: CLOSER, plays: false },
  caption: { ...MAKE_A_BEAT, footnote: 'NO ACCOUNT · NO ADS · NO TRACKING' },
};

/** How long a bar of a song lasts. */
export const barSeconds = (song: Song): number => stepSeconds(song.bpm) * STEPS_PER_BAR;

/** How many bars a song's beat takes to come round: its first pattern's, as the studio plays it. */
export const loopBars = (song: Song): number => song.patterns[0].bars;

/**
 * The film timed to its songs: each scene as long as its bars, each song picked up where it was
 * left, and the closing held from the last song's final downbeat to the film's end.
 */
export const planFilm = (songs: Readonly<Record<FilmSong, Song>>): Film => {
  const barsPlayed = new Map<FilmSong, number>();
  const shots: Shot[] = [];
  const parts: SongPart[] = [];
  let time = 0;
  for (const { bars, ...scene } of STORYBOARD) {
    const song = songs[scene.song];
    const played = barsPlayed.get(scene.song) ?? 0;
    const seconds = bars * barSeconds(song);
    shots.push({ ...scene, start: time, end: time + seconds, songFrom: played * barSeconds(song) });
    const part = parts.at(-1);
    if (part?.song === scene.song) parts[parts.length - 1] = { ...part, bars: part.bars + bars };
    else parts.push({ song: scene.song, start: time, bars, endsOnDownbeat: false });
    barsPlayed.set(scene.song, played + bars);
    time += seconds;
  }
  return closed({ shots, parts, finalDownbeat: time, songs });
};

/** Lets the last song end on the downbeat after its bars, and holds the closing from there. */
const closed = ({
  shots,
  parts,
  finalDownbeat,
  songs,
}: {
  readonly shots: readonly Shot[];
  readonly parts: readonly SongPart[];
  readonly finalDownbeat: number;
  readonly songs: Readonly<Record<FilmSong, Song>>;
}): Film => {
  const lastPart = parts.at(-1);
  if (lastPart === undefined) throw new Error('The film has no scenes.');
  const song = songs[lastPart.song];
  if (lastPart.bars % loopBars(song) !== 0) {
    throw new Error('The last song must play its beat through, to land on its first step.');
  }
  if (FILM_SECONDS - finalDownbeat < SHORTEST_RING_OUT) {
    throw new Error('The scenes run too long to leave the last downbeat time to ring out.');
  }
  const closing: Shot = {
    ...CLOSING,
    song: lastPart.song,
    start: finalDownbeat,
    end: FILM_SECONDS,
    songFrom: lastPart.bars * barSeconds(song),
  };
  return {
    seconds: FILM_SECONDS,
    shots: [...shots, closing],
    songs: [...parts.slice(0, -1), { ...lastPart, endsOnDownbeat: true }],
    finalDownbeat,
  };
};

/** The shot on screen at a time; the last one after the film's end. */
export const shotAt = (film: Film, time: number): Shot => {
  const shot = film.shots.find((candidate) => time < candidate.end) ?? film.shots.at(-1);
  if (shot === undefined) throw new Error('The film has no shots.');
  return shot;
};
