import { LESSONS } from '@/domain/coach/lessons';

/** What a studio does as it opens: play its song for listening, or start a lesson. */
export type StudioStart =
  { readonly kind: 'listen' } | { readonly kind: 'lesson'; readonly lesson: number };

const LISTEN = 'listen';
const LESSON_PREFIX = 'lesson-';

/** A start written into a route's address, as the welcome opens a studio. */
export const studioStartParam = (start: StudioStart): string =>
  start.kind === 'listen' ? LISTEN : `${LESSON_PREFIX}${start.lesson}`;

/** The start a route's address asks for; anything else asks for none. */
export const parseStudioStart = (param: string | undefined): StudioStart | undefined => {
  if (param === LISTEN) return { kind: 'listen' };
  if (param?.startsWith(LESSON_PREFIX) !== true) return undefined;
  const lesson = Number(param.slice(LESSON_PREFIX.length));
  return Number.isInteger(lesson) && LESSONS[lesson] !== undefined
    ? { kind: 'lesson', lesson }
    : undefined;
};
