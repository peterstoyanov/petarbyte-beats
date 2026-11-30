import { NOTE_NAMES, pitchClassOf, type PitchClass } from '../music/notes';
import type { ScaleName } from '../music/scales';
import type { Song } from '../song/types';

/**
 * Sets the song's key, written as the web studio writes it: the root with a sharp where it needs
 * one, then the scale, such as "F# minor".
 */
export const setKey = (song: Song, root: PitchClass, scale: ScaleName): Song => {
  const key = `${NOTE_NAMES[pitchClassOf(root)] ?? 'C'} ${scale}`;
  return key === song.key ? song : { ...song, key };
};
