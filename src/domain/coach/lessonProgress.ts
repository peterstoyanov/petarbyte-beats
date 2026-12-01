import type { LessonEvent, Lesson } from './lessons';
import type { CoachContext } from './topics';

/** Where a lesson is: which step, and how many times its event has happened so far. */
export type LessonPlace = {
  readonly lesson: number;
  readonly step: number;
  readonly counted: number;
};

/** What happened in the studio that may move a lesson on. */
export type LessonHappening =
  | { readonly kind: 'edit' }
  | { readonly kind: 'event'; readonly event: LessonEvent }
  | { readonly kind: 'read' };

/** Where a lesson goes: it stays, counts toward its step, moves to a step further on, or is done. */
export type LessonMove =
  | { readonly kind: 'stay' }
  | { readonly kind: 'counted'; readonly place: LessonPlace }
  | { readonly kind: 'next'; readonly place: LessonPlace }
  | { readonly kind: 'finished' };

export const startPlace = (lesson: number): LessonPlace => ({ lesson, step: 0, counted: 0 });

/**
 * Where a lesson on the beat there is begins: at its first step the beat does not meet already.
 * A lesson that opens a beat of its own begins at its first step.
 */
export const openLesson = (
  lessons: readonly Lesson[],
  lesson: number,
  context: CoachContext,
): LessonMove => {
  const opened = lessons[lesson];
  if (opened === undefined) return { kind: 'stay' };
  if (opened.startCode !== undefined) return { kind: 'next', place: startPlace(lesson) };
  return passStep(opened, { lesson, step: -1, counted: 0 }, context);
};

/**
 * Where a lesson goes after something happens, as the web studio's lessons check: a step that asks
 * for a beat moves on once the beat is so, one that waits for Play or step by step once it has
 * happened often enough, and one to read when its button is pressed. A step whose beat is already
 * so when it comes is passed at once.
 */
export const moveLesson = (
  lessons: readonly Lesson[],
  place: LessonPlace,
  happening: LessonHappening,
  context: CoachContext,
): LessonMove => {
  const lesson = lessons[place.lesson];
  const step = lesson?.steps[place.step];
  if (lesson === undefined || step === undefined) return { kind: 'stay' };

  const goal = step.goal;
  if (goal.kind === 'event' && happening.kind === 'event' && happening.event === goal.event) {
    const counted = place.counted + 1;
    if (counted < goal.times) return { kind: 'counted', place: { ...place, counted } };
    return passStep(lesson, place, context);
  }
  const isPassed =
    (goal.kind === 'beat' && happening.kind === 'edit' && goal.isMet(context)) ||
    (goal.kind === 'read' && happening.kind === 'read');
  return isPassed ? passStep(lesson, place, context) : { kind: 'stay' };
};

const passStep = (lesson: Lesson, place: LessonPlace, context: CoachContext): LessonMove => {
  let step = place.step + 1;
  while (step < lesson.steps.length) {
    const goal = lesson.steps[step]?.goal;
    if (goal?.kind !== 'beat' || !goal.isMet(context)) {
      return { kind: 'next', place: { lesson: place.lesson, step, counted: 0 } };
    }
    step++;
  }
  return { kind: 'finished' };
};
