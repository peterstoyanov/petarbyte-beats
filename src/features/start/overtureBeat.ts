import { parseSongCode } from '@/domain/csharp/parseSongCode';
import type { DrumStep } from '@/domain/song/types';

/** One drum of the beat: its name in the code, and its steps. */
export type BeatLane = {
  readonly name: string;
  readonly steps: readonly DrumStep[];
};

/** A beat as the first screen draws it: how fast it goes, and each drum's steps. */
export type OvertureBeat = {
  readonly bpm: number;
  readonly lanes: readonly BeatLane[];
};

/**
 * The beat the app opens on the first time, written as the studio writes a beat. The screen draws
 * what the studio reads from this code, so what it shows is code that plays, not a picture of it.
 */
export const OVERTURE_BEAT_CODE = [
  'var song = new Song(bpm: 96, bars: 1, swing: 0, key: "C minor");',
  'var kick = song.Drum(Drums.Kick808, "X.....x...X.....");',
  'var clap = song.Drum(Drums.Clap,    "....X.......X...");',
  'var hat  = song.Drum(Drums.Hat808,  "x.x.x.x.x.x.xxx.");',
  'song.Play();',
].join('\n');

/** The drums of a beat's code and their steps, as the studio reads them. */
export const readBeat = (code: string): OvertureBeat => {
  const result = parseSongCode(code);
  if (result.status === 'failed') {
    throw new Error(`The beat's code does not read: ${result.problem.message}`);
  }
  const { bpm, channels, patterns } = result.song;
  const [pattern] = patterns;
  const lanes = channels
    .filter((channel) => channel.kind === 'drum')
    .map((drum) => ({ name: drum.id, steps: pattern.hits[drum.id] ?? [] }));
  return { bpm, lanes };
};

export const OVERTURE_BEAT: OvertureBeat = readBeat(OVERTURE_BEAT_CODE);

/**
 * The beat the start screen plays without a sound each time it opens: a boom bap groove, a
 * different beat from the first screen's, so the app greets a returning person with something new.
 */
export const MENU_BEAT_CODE = [
  'var song = new Song(bpm: 90, bars: 1, swing: 0, key: "A minor");',
  'var kick  = song.Drum(Drums.LofiKick, "X......x..X.....");',
  'var snare = song.Drum(Drums.Snare909, "....X.......X..x");',
  'var hat   = song.Drum(Drums.Hat909,   "x.x.x.xxx.x.x.x.");',
  'song.Play();',
].join('\n');

export const MENU_BEAT: OvertureBeat = readBeat(MENU_BEAT_CODE);
