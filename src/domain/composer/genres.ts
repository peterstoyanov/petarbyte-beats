import type { Genre } from './genre';
import { BAND } from './genres/band';
import { ELECTRONIC } from './genres/electronic';
import { HIP_HOP } from './genres/hipHop';
import { LATIN } from './genres/latin';

/** Every genre the composer writes in, by family. */
export const GENRES = {
  ...HIP_HOP,
  ...LATIN,
  ...ELECTRONIC,
  ...BAND,
} as const satisfies Record<string, Genre>;

export type GenreId = keyof typeof GENRES;

const isGenreIdKey = (key: string): key is GenreId => Object.hasOwn(GENRES, key);

/** The genres in the order the song list shows them, starting with boom bap. */
export const GENRE_IDS: readonly [GenreId, ...GenreId[]] = [
  'boomBap',
  ...Object.keys(GENRES)
    .filter(isGenreIdKey)
    .filter((id) => id !== 'boomBap'),
];

export const isGenreId = (value: unknown): value is GenreId =>
  typeof value === 'string' && isGenreIdKey(value);
