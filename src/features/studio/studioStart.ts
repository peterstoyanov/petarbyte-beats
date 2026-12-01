import { LESSONS } from '@/domain/coach/lessons';

/** What a studio does as it opens: play its song for listening, or start a lesson. */
export type StudioStart =
  { readonly kind: 'listen' } | { readonly kind: 'lesson'; readonly lesson: number };

const LISTEN = 'listen';
const LESSON_PREFIX = 'lesson-';
const LESSON_PARAM = /^lesson-(\d+)$/;

/** A start written into a route's address, as the welcome opens a studio. */
export const studioStartParam = (start: StudioStart): string =>
  start.kind === 'listen' ? LISTEN : `${LESSON_PREFIX}${start.lesson}`;

/** The start a route's address asks for; anything else asks for none. */
export const parseStudioStart = (param: string | undefined): StudioStart | undefined => {
  if (param === LISTEN) return { kind: 'listen' };
  const digits = LESSON_PARAM.exec(param ?? '')?.[1];
  if (digits === undefined) return undefined;
  const lesson = Number(digits);
  return LESSONS[lesson] === undefined ? undefined : { kind: 'lesson', lesson };
};
