import { pickOne, type Random } from '@/domain/random/seededRandom';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep } from '@/domain/song/types';

import { SECTION_BARS, type SectionKind } from './form';
import type { DrumPart, DrumRole, Genre, GenreDrums } from './genre';
import { repeatBar, stepsOf } from './rhythm';

/** One bar of each drum a song plays, picked once so its verses groove alike, and its choruses. */
export type DrumChoice = {
  readonly verse: Readonly<Partial<Record<DrumRole, readonly DrumStep[]>>>;
  readonly chorus: Readonly<Partial<Record<DrumRole, readonly DrumStep[]>>>;
  /** The last beat of a phrase, four steps. */
  readonly fill: readonly DrumStep[];
};

/** What a section's drums play: four bars of each drum of the genre, rests where it is quiet. */
export type SectionDrums = Readonly<Partial<Record<DrumRole, readonly DrumStep[]>>>;

const SECTION_STEPS = SECTION_BARS * STEPS_PER_BAR;
const LAST_BAR = SECTION_STEPS - STEPS_PER_BAR;
const LAST_BEAT = SECTION_STEPS - STEPS_PER_BEAT;
/** A build rolls on the snare in quarters, eighths, then sixteenths, soft and then loud. */
const ROLL: readonly DrumStep[] = [
  ...stepsOf('x...x...x...x...'),
  ...stepsOf('x.x.x.x.x.x.x.x.'),
  ...stepsOf('xxxxxxxxxxxxxxxx'),
  ...stepsOf('XXXXXXXXXXXXXXXX'),
];

/** The drums a genre has that play grooves, as against a crash or a riser struck once. */
const GROOVE_ROLES = ['kick', 'snare', 'clap', 'hat', 'openHat', 'perc'] as const;

type GrooveRole = (typeof GROOVE_ROLES)[number];

/** Picks the bars a song's drums play. */
export const chooseDrums = (drums: GenreDrums, random: Random): DrumChoice => {
  const verse: Partial<Record<DrumRole, readonly DrumStep[]>> = {};
  const chorus: Partial<Record<DrumRole, readonly DrumStep[]>> = {};
  for (const role of GROOVE_ROLES) {
    const part = drums[role];
    if (part === undefined) continue;
    verse[role] = stepsOf(pickOne(random, part.verse));
    chorus[role] = stepsOf(pickOne(random, part.chorus ?? part.verse));
  }
  const fill = stepsOf(pickOne(random, drums.fills)).slice(0, STEPS_PER_BEAT);
  return { verse, chorus, fill };
};

type SectionSpec = {
  readonly kind: SectionKind;
  readonly genre: Genre;
  readonly choice: DrumChoice;
  readonly random: Random;
};

/**
 * What the drums play in a section. A verse grooves and a chorus grooves harder, with its clap,
 * open hat, percussion and a crash on top; each ends its phrase with a fill. Before a chorus the
 * drums build: dance music rolls the snare faster and faster and drops the kick out for the last
 * bar, other music lifts with a longer fill. A bridge leaves the kick out, an intro brings the
 * drums in, and an outro thins them out to one last hit.
 */
export const sectionDrums = ({ kind, genre, choice, random }: SectionSpec): SectionDrums => {
  const { drums } = genre;
  const groove = (role: GrooveRole, from: DrumChoice['verse']) =>
    withGhosts(repeated(from[role]), drums[role], random);
  const always = drums.perc?.isAlwaysOn === true;
  const base = (from: DrumChoice['verse']) => ({
    kick: groove('kick', from),
    snare: withFill(groove('snare', from), choice.fill),
    hat: groove('hat', from),
    ...(always ? { perc: groove('perc', from) } : {}),
  });

  switch (kind) {
    case 'verse':
      return base(choice.verse);
    case 'chorus':
      return {
        ...base(choice.chorus),
        clap: groove('clap', choice.chorus),
        openHat: groove('openHat', choice.chorus),
        perc: groove('perc', choice.chorus),
        crash: struck(0),
      };
    case 'pre':
      return genre.family === 'electronic'
        ? rollingBuild(choice, drums)
        : liftingBuild(choice, drums);
    case 'bridge':
      return {
        hat: repeated(choice.verse.hat),
        ...(drums.perc === undefined ? {} : { perc: repeated(choice.verse.perc) }),
        snare: withFill(rests(), choice.fill),
      };
    case 'intro':
      return genre.intro === 'drums' ? drumIntro(choice, always) : keysIntro(choice);
    case 'outro':
      return outro(choice);
  }
};

const rollingBuild = (choice: DrumChoice, drums: GenreDrums): SectionDrums => ({
  kick: onlyBars(repeated(choice.verse.kick), [0, 1, 2]),
  hat: onlyBars(repeated(choice.verse.hat), [0, 1, 2]),
  snare: ROLL,
  ...(drums.riser === undefined ? {} : { riser: struck(LAST_BAR) }),
});

const liftingBuild = (choice: DrumChoice, drums: GenreDrums): SectionDrums => {
  const kick = onlyBars(repeated(choice.verse.kick), [0, 1, 2]);
  const snare = repeated(choice.verse.snare);
  const fill = [...choice.fill, ...choice.fill];
  return {
    kick: kick.map((step, index) => (index === LAST_BAR ? 2 : step)),
    hat: repeated(choice.verse.hat),
    snare: [...snare.slice(0, SECTION_STEPS - fill.length), ...fill],
    ...(drums.riser === undefined ? {} : { riser: struck(LAST_BAR) }),
  };
};

const drumIntro = (choice: DrumChoice, always: boolean): SectionDrums => ({
  kick: repeated(choice.verse.kick),
  hat: repeated(choice.verse.hat),
  snare: withFill(onlyBars(repeated(choice.verse.snare), [2, 3]), choice.fill),
  ...(always ? { perc: onlyBars(repeated(choice.verse.perc), [2, 3]) } : {}),
});

const keysIntro = (choice: DrumChoice): SectionDrums => ({
  hat: onlyBars(repeated(choice.verse.hat), [2, 3]),
  snare: withFill(rests(), choice.fill),
});

const outro = (choice: DrumChoice): SectionDrums => {
  const kick = onlyBars(repeated(choice.verse.kick), [0, 1]);
  return {
    kick: kick.map((step, index) => (index === 2 * STEPS_PER_BAR || index === LAST_BAR ? 2 : step)),
    snare: onlyBars(repeated(choice.verse.snare), [0, 1]),
    hat: onlyBars(repeated(choice.verse.hat), [0, 1, 2]),
    crash: struck(LAST_BAR),
  };
};

/** A bar played through the section, or rests when the genre has no such drum. */
const repeated = (bar: readonly DrumStep[] | undefined): DrumStep[] =>
  bar === undefined ? rests() : repeatBar(bar, SECTION_BARS);

/** Quiet hits added on rests now and then, so no two bars are quite alike. */
const withGhosts = (steps: DrumStep[], part: DrumPart | undefined, random: Random): DrumStep[] => {
  const chance = part?.ghosts ?? 0;
  if (chance === 0) return steps;
  return steps.map((step) => (step === 0 && random() < chance ? 1 : step));
};

/** The steps with their last beat played as the fill. */
const withFill = (steps: readonly DrumStep[], fill: readonly DrumStep[]): DrumStep[] => [
  ...steps.slice(0, LAST_BEAT),
  ...fill,
];

/** The steps of only some bars, the others at rest. */
const onlyBars = (steps: readonly DrumStep[], bars: readonly number[]): DrumStep[] =>
  steps.map((step, index) => (bars.includes(Math.floor(index / STEPS_PER_BAR)) ? step : 0));

/** One loud hit at a step, the rest of the section quiet. */
const struck = (at: number): DrumStep[] => rests().map((_, index) => (index === at ? 2 : 0));

const rests = (): DrumStep[] => Array.from({ length: SECTION_STEPS }, (): DrumStep => 0);
