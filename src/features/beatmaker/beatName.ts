import type { BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { keyNameIn } from '@/domain/classics/themeWords';
import { GENRES } from '@/domain/composer/genres';
import type { Locale } from '@/domain/i18n/locales';
import { composedSongTitle } from '@/presets/composedSongs';
import { genreNameIn } from '@/presets/presetWords';

/** What a beat is called, on the screen and in its video. */
export type BeatName = {
  readonly title: string;
  /** The genre, when the title names a song; undefined when the title is the genre itself. */
  readonly genre: string | undefined;
};

/**
 * A beat is called after the song it is, when its recipe is one of the composed songs, as one
 * picked from the song list to hear with the person's sounds; any other is called by its genre.
 * A song keeps its title in every language; the genre is said in the person's.
 */
export const beatName = ({ style, seed }: BeatRecipe, locale: Locale = 'en'): BeatName => {
  const genre = genreNameIn(style, GENRES[style].name, locale);
  const song = composedSongTitle(style, seed);
  return song === undefined ? { title: genre, genre: undefined } : { title: song, genre };
};

/** A beat's details on one line, after its genre when its title names a song. */
export const beatDetails = (name: BeatName, details: readonly string[]): string =>
  [...(name.genre === undefined ? [] : [name.genre]), ...details].join(' · ');

/** A beat's key in the person's language; in English it stays as the studio writes it. */
export const beatKeyIn = (studioKey: string, locale: Locale): string =>
  locale === 'en' ? studioKey : keyNameIn(studioKey, locale);
