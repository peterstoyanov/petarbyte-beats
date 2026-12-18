import { STEPS_PER_BAR } from '@/domain/song/limits';
import { stepSeconds } from '@/domain/song/timing';

import type { GenreFamily } from './genre';

/** The parts a song is made of. Each is a pattern of four bars, played once or more in a row. */
export const SECTION_KINDS = ['intro', 'verse', 'pre', 'chorus', 'bridge', 'outro'] as const;

export type SectionKind = (typeof SECTION_KINDS)[number];

/** The sections of a song in the order they play: it opens on its intro and ends on its outro. */
export type Form = readonly ['intro', ...SectionKind[]];

/** The forms the genres choose from. */
export const FORMS = {
  /** A song with a pre-chorus and a bridge, as pop, R&B and rock are written. */
  song: [
    ['intro', 'verse', 'pre', 'chorus', 'verse', 'pre', 'chorus', 'bridge', 'chorus', 'outro'],
    ['intro', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus', 'outro'],
  ],
  /** Verses and hooks, as a rap song goes, sometimes opening on its hook. */
  rap: [
    ['intro', 'verse', 'chorus', 'verse', 'chorus', 'outro'],
    ['intro', 'chorus', 'verse', 'chorus', 'verse', 'chorus', 'outro'],
    ['intro', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus', 'outro'],
  ],
  /** A club track: it builds and drops twice, with a breakdown between. */
  club: [
    ['intro', 'verse', 'pre', 'chorus', 'bridge', 'pre', 'chorus', 'outro'],
    ['intro', 'pre', 'chorus', 'verse', 'bridge', 'pre', 'chorus', 'outro'],
  ],
  /** A tune played, a middle part, and the tune again. */
  tune: [
    ['intro', 'verse', 'chorus', 'bridge', 'verse', 'chorus', 'outro'],
    ['intro', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus', 'outro'],
  ],
} as const satisfies Record<string, readonly [Form, ...Form[]]>;

/** A section of the form, with how many times its four bars play in a row. */
export type FormPart = {
  readonly kind: SectionKind;
  readonly passes: number;
};

export const SECTION_BARS = 4;

/** The shortest a song lasts, in seconds, and the longest it is made to last. */
export const SONG_SECONDS = { min: 95, max: 200 } as const;

/** Eight bars of verse and chorus, four of the rest, before the song is fitted to its length. */
const PASSES = {
  intro: 1,
  verse: 2,
  pre: 1,
  chorus: 2,
  bridge: 1,
  outro: 1,
} as const satisfies Record<SectionKind, number>;

/**
 * How a short song grows, in this order: each verse to sixteen bars, as a rap verse runs, then
 * each chorus, then the intro and the outro.
 */
const GROWTH = [
  { kind: 'verse', by: 2 },
  { kind: 'chorus', by: 2 },
  { kind: 'intro', by: 1 },
  { kind: 'outro', by: 1 },
] as const satisfies readonly { kind: SectionKind; by: number }[];
const MAX_PASSES = 4;
/** How a long song shrinks, in this order, the later sections first. */
const SHRINKS_FIRST: readonly SectionKind[] = ['bridge', 'verse', 'chorus'];

/** What each family calls its sections in the code: a hip hop chorus is its hook. */
const SECTION_NAMES = {
  hipHop: { chorus: 'hook' },
  latin: { chorus: 'hook' },
  electronic: { pre: 'build', chorus: 'drop', bridge: 'breakdown' },
  band: {},
} as const satisfies Record<GenreFamily, Partial<Record<SectionKind, string>>>;

/** The name a section's pattern goes by in the code. */
export const sectionName = (kind: SectionKind, family: GenreFamily): string => {
  const names: Partial<Record<SectionKind, string>> = SECTION_NAMES[family];
  return names[kind] ?? kind;
};

/**
 * The form with how many times each section plays, so the song lasts from SONG_SECONDS.min to
 * about SONG_SECONDS.max at its tempo: a fast song plays its verses and choruses longer, a slow
 * one shorter, the verses first.
 */
export const fitForm = (form: Form, bpm: number): FormPart[] => {
  const parts: { kind: SectionKind; passes: number }[] = form.map((kind) => ({
    kind,
    passes: PASSES[kind],
  }));
  const passSeconds = SECTION_BARS * STEPS_PER_BAR * stepSeconds(bpm);
  const seconds = () => parts.reduce((total, part) => total + part.passes, 0) * passSeconds;

  for (const { kind, by } of GROWTH) {
    for (const part of parts.filter((candidate) => candidate.kind === kind)) {
      if (seconds() < SONG_SECONDS.min && part.passes + by <= MAX_PASSES) part.passes += by;
    }
  }
  for (const kind of SHRINKS_FIRST) {
    for (const part of parts.filter((candidate) => candidate.kind === kind).reverse()) {
      if (seconds() > SONG_SECONDS.max && part.passes > 1) part.passes -= 1;
    }
  }
  return parts;
};

/** Each kind of section in the form once, in the order they first play. */
export const sectionKindsOf = (form: Form): SectionKind[] => [...new Set(form)];
