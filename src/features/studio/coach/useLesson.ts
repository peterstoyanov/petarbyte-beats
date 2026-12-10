import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { StudioPlace } from '@/domain/coach/coachCommands';
import {
  moveLesson,
  openLesson,
  type LessonHappening,
  type LessonMove,
  type LessonPlace,
} from '@/domain/coach/lessonProgress';
import { LESSONS, type LessonCommand, type LessonStep } from '@/domain/coach/lessons';
import type { CoachContext } from '@/domain/coach/topics';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import type { StepMove } from '@/domain/playback/stepping';
import type { Song } from '@/domain/song/types';

/** The lesson under way: none, a step to do, or the end of a lesson just finished. */
export type LessonState =
  | { readonly kind: 'off' }
  | {
      readonly kind: 'step';
      readonly place: LessonPlace;
      readonly step: LessonStep;
      /** Whether the step before it has just been done, to say so. */
      readonly isFreshlyPassed: boolean;
    }
  | { readonly kind: 'finished'; readonly lesson: number };

type UseLessonProps = {
  readonly context: CoachContext;
  readonly isPlaying: boolean;
  readonly play: () => void;
  readonly stepBy: (move: StepMove) => void;
  readonly showView: (view: StudioPlace) => void;
  /** Puts in a lesson's beat; a change of one kind undoes as one. */
  readonly replaceSong: (song: Song, mergingKind: string) => void;
  readonly markDone: (lesson: number) => void;
};

export type LessonRun = {
  readonly state: LessonState;
  readonly start: (lesson: number) => void;
  /** Presses a step's button to say it is read. */
  readonly next: () => void;
  /** Does the step for the person, as "Do it for me". */
  readonly help: () => void;
  readonly show: () => void;
  readonly stop: () => void;
  /** Tells the lesson a step was played with step by step. */
  readonly noteStep: () => void;
};

/** Step by step done for the person goes slowly enough to hear each step. */
const HELP_GAP_MS = 350;

/**
 * A lesson as the web studio runs it: it opens its beat, then follows the studio, moving on when
 * the beat is as a step asks, when Play or step by step has happened, or when a step is read.
 * A finished lesson is kept as done.
 */
export const useLesson = ({
  context,
  isPlaying,
  play,
  stepBy,
  showView,
  replaceSong,
  markDone,
}: UseLessonProps): LessonRun => {
  const [state, setState] = useState<LessonState>({ kind: 'off' });
  const { callSpaced, cancelCalls } = useSpacedCalls();

  // Help still under way belongs to the step it was asked for, and stops when that step is left.
  const stepKey = state.kind === 'step' ? `${state.place.lesson}:${state.place.step}` : state.kind;
  useEffect(() => cancelCalls, [stepKey, cancelCalls]);

  // A change of the beat or of Play is checked while rendering, React's way to adjust state to props.
  const { song, pattern } = context;
  const [followed, setFollowed] = useState({ song, pattern, isPlaying });
  const isEdited = followed.song !== song || followed.pattern !== pattern;
  const hasStartedPlaying = isPlaying && !followed.isPlaying;
  if (isEdited || followed.isPlaying !== isPlaying) {
    setFollowed({ song, pattern, isPlaying });
    let followedState = state;
    if (isEdited) followedState = afterHappening(followedState, { kind: 'edit' }, context);
    if (hasStartedPlaying) {
      followedState = afterHappening(followedState, { kind: 'event', event: 'play' }, context);
    }
    if (followedState !== state) setState(followedState);
  }

  // A finished lesson is kept as done, once.
  const finishedLesson = state.kind === 'finished' ? state.lesson : undefined;
  useEffect(() => {
    if (finishedLesson !== undefined) markDone(finishedLesson);
  }, [finishedLesson, markDone]);

  // The updater form applies events that come quickly, such as steps done for the person, in order.
  const happen = useCallback(
    (happening: LessonHappening) =>
      setState((current) => afterHappening(current, happening, context)),
    [context],
  );
  const noteStep = useCallback(() => happen({ kind: 'event', event: 'step' }), [happen]);

  const start = useCallback(
    (lesson: number) => {
      const startCode = LESSONS[lesson]?.startCode;
      cancelCalls();
      if (startCode !== undefined) {
        const opened = parseSongCode(startCode);
        if (opened.status === 'parsed') replaceSong(opened.song, `lesson:${lesson}`);
      }
      setState(stateAfter({ kind: 'off' }, lesson, openLesson(LESSONS, lesson, context)));
    },
    [cancelCalls, replaceSong, context],
  );

  const runCommand = useCallback(
    (command: LessonCommand) => {
      if (command.kind === 'play') {
        play();
        return;
      }
      stepBy(1);
      noteStep();
    },
    [play, stepBy, noteStep],
  );
  const help = useCallback(() => {
    if (state.kind !== 'step') return;
    const helped = state.step.help?.(context);
    if (helped === undefined) return;
    if (helped.kind === 'edit') {
      replaceSong(helped.song, `lesson:${state.place.lesson}:help`);
      return;
    }
    callSpaced(
      helped.commands.map((command) => () => runCommand(command)),
      HELP_GAP_MS,
    );
  }, [state, context, replaceSong, callSpaced, runCommand]);

  const next = useCallback(() => happen({ kind: 'read' }), [happen]);
  const show = useCallback(() => {
    if (state.kind === 'step' && state.step.show !== undefined) showView(state.step.show);
  }, [state, showView]);
  const stop = useCallback(() => {
    cancelCalls();
    setState({ kind: 'off' });
  }, [cancelCalls]);

  return useMemo(
    () => ({ state, start, next, help, show, stop, noteStep }),
    [state, start, next, help, show, stop, noteStep],
  );
};

const afterHappening = (
  state: LessonState,
  happening: LessonHappening,
  context: CoachContext,
): LessonState => {
  if (state.kind !== 'step') return state;
  return stateAfter(
    state,
    state.place.lesson,
    moveLesson(LESSONS, state.place, happening, context),
  );
};

const stateAfter = (state: LessonState, lesson: number, move: LessonMove): LessonState => {
  switch (move.kind) {
    case 'stay':
      return state;
    case 'counted':
      return state.kind === 'step' ? { ...state, place: move.place } : state;
    case 'next':
      return stepState(move.place, move.place.step > 0);
    case 'finished':
      return { kind: 'finished', lesson };
  }
};

/** Calls made one after another, a gap apart; each new batch, and leaving, cancels the last. */
const useSpacedCalls = () => {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cancelCalls = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => cancelCalls, [cancelCalls]);
  const callSpaced = useCallback(
    (calls: readonly (() => void)[], gapMs: number) => {
      cancelCalls();
      timers.current = calls.map((call, index) => setTimeout(call, index * gapMs));
    },
    [cancelCalls],
  );
  return { callSpaced, cancelCalls };
};

const stepState = (place: LessonPlace, isFreshlyPassed: boolean): LessonState => {
  const step = LESSONS[place.lesson]?.steps[place.step];
  return step === undefined ? { kind: 'off' } : { kind: 'step', place, step, isFreshlyPassed };
};
