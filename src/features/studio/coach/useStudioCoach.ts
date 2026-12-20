import { useCallback, useMemo, useState } from 'react';

import { leavesCoach, type CoachAction, type CoachCommand } from '@/domain/coach/coachCommands';
import type { SongTitle } from '@/domain/coach/readCommand';
import type { CoachContext } from '@/domain/coach/topics';
import type { Locale } from '@/domain/i18n/locales';
import type { MidiNote } from '@/domain/music/notes';
import type { StepMove } from '@/domain/playback/stepping';
import type { InstrumentChannel, Song } from '@/domain/song/types';
import { useLanguage } from '@/features/language/LanguageProvider';
import { useLessonsDone } from '@/features/lessons/LessonsProvider';
import { PRESETS, presetTitleIn } from '@/presets/catalog';

import { useCoachChat, type CoachChat } from './useCoachChat';
import { useCoachCommands, type CoachReach } from './useCoachCommands';
import { useHearChords } from './useHearChords';
import { useLesson, type LessonRun } from './useLesson';

/**
 * The built-in songs, which the coach opens by their titles: a classic by the name the language
 * gives it first, then by its English one.
 */
const songTitlesIn = (locale: Locale): readonly SongTitle[] =>
  PRESETS.flatMap((preset) => {
    const title = presetTitleIn(preset, locale);
    const english = { id: preset.id, title: preset.title };
    return title === preset.title ? [english] : [{ id: preset.id, title }, english];
  });

type StudioCoachSpec = Omit<CoachReach, 'hearChords' | 'startLesson'> & {
  readonly context: CoachContext;
  readonly isPlaying: boolean;
  readonly auditionNote: (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;
  /** Puts in a lesson's beat; a change of one kind undoes as one. */
  readonly replaceSong: (song: Song, mergingKind: string) => void;
  /** Whether the person is shown the code; those who came for the music alone are not. */
  readonly hasCode: boolean;
};

export type StudioCoach = {
  readonly isOpen: boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly chat: CoachChat;
  readonly act: (action: CoachAction) => void;
  /** Opens the coach on what a line of the code does. */
  readonly explainLine: (line: string, lineNumber: number) => void;
  readonly lesson: LessonRun;
  /** Step by step, which a lesson may be waiting for. */
  readonly stepBy: (move: StepMove) => void;
};

/**
 * The studio's coach: its chat and its lessons, kept while the studio is open, and the studio's
 * actions that carry out what it is asked. Opening it the first time says hello.
 */
export const useStudioCoach = ({
  context,
  isPlaying,
  auditionNote,
  replaceSong,
  hasCode,
  ...reach
}: StudioCoachSpec): StudioCoach => {
  const [isOpen, setIsOpen] = useState(false);
  const { markDone } = useLessonsDone();
  const lesson = useLesson({
    context,
    isPlaying,
    play: reach.play,
    stepBy: reach.stepBy,
    showView: reach.showView,
    replaceSong,
    markDone,
  });
  const { noteStep, start: startLesson } = lesson;
  const { stepBy: stepInStudio } = reach;
  const stepBy = useCallback(
    (move: StepMove) => {
      stepInStudio(move);
      // Lessons wait for steps forward.
      if (move === 1) noteStep();
    },
    [stepInStudio, noteStep],
  );
  const hearChords = useHearChords(auditionNote);
  const runInStudio = useCoachCommands({ ...reach, stepBy, hearChords, startLesson });
  // The coach steps aside for a command whose result is to be seen, typed or tapped.
  const run = useCallback(
    (command: CoachCommand) => {
      runInStudio(command);
      if (leavesCoach(command)) setIsOpen(false);
    },
    [runInStudio],
  );
  const { locale } = useLanguage();
  const songs = useMemo(() => songTitlesIn(locale), [locale]);
  const chat = useCoachChat({ context, songs, run, hasCode });
  const { greet } = chat;

  const open = useCallback(() => {
    greet();
    setIsOpen(true);
  }, [greet]);
  const close = useCallback(() => setIsOpen(false), []);
  const act = useCallback((action: CoachAction) => run(action.command), [run]);
  const { explain } = chat;
  const explainLine = useCallback(
    (line: string, lineNumber: number) => {
      explain(line, lineNumber);
      setIsOpen(true);
    },
    [explain],
  );

  return useMemo(
    () => ({ isOpen, open, close, chat, act, explainLine, lesson, stepBy }),
    [isOpen, open, close, chat, act, explainLine, lesson, stepBy],
  );
};
