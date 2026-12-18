import type { BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { GENRES } from '@/domain/composer/genres';
import { composedSongTitle } from '@/presets/composedSongs';

/** What a beat is called, on the screen and in its video. */
export type BeatName = {
  readonly title: string;
  /** The genre, when the title names a song; undefined when the title is the genre itself. */
  readonly genre: string | undefined;
};

/**
 * A beat is called after the song it is, when its recipe is one of the composed songs, as one
 * picked from the song list to hear with the person's sounds; any other is called by its genre.
 */
export const beatName = ({ style, seed }: BeatRecipe): BeatName => {
  const genre = GENRES[style].name;
  const song = composedSongTitle(style, seed);
  return song === undefined ? { title: genre, genre: undefined } : { title: song, genre };
};

/** A beat's details on one line, after its genre when its title names a song. */
export const beatDetails = (name: BeatName, details: readonly string[]): string =>
  [...(name.genre === undefined ? [] : [name.genre]), ...details].join(' · ');
