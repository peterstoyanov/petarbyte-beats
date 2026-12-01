import { useCallback, useMemo, useState } from 'react';

import { leavesCoach, type CoachAction, type CoachCommand } from '@/domain/coach/coachCommands';
import type { SongTitle } from '@/domain/coach/readCommand';
import type { CoachContext } from '@/domain/coach/topics';
import type { MidiNote } from '@/domain/music/notes';
import type { InstrumentChannel } from '@/domain/song/types';
import { PRESETS } from '@/presets/catalog';

import { useCoachChat, type CoachChat } from './useCoachChat';
import { useCoachCommands, type CoachReach } from './useCoachCommands';
import { useHearChords } from './useHearChords';

/** The built-in songs, which the coach opens by their titles. */
const SONG_TITLES: readonly SongTitle[] = PRESETS.map(({ id, title }) => ({ id, title }));

type StudioCoachSpec = Omit<CoachReach, 'hearChords'> & {
  readonly context: CoachContext;
  readonly auditionNote: (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;
};

export type StudioCoach = {
  readonly isOpen: boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly chat: CoachChat;
  readonly act: (action: CoachAction) => void;
};

/**
 * The studio's coach: its chat, kept while the studio is open, and the studio's actions that
 * carry out what it is asked. Opening it the first time says hello.
 */
export const useStudioCoach = ({
  context,
  auditionNote,
  ...reach
}: StudioCoachSpec): StudioCoach => {
  const [isOpen, setIsOpen] = useState(false);
  const hearChords = useHearChords(auditionNote);
  const runInStudio = useCoachCommands({ ...reach, hearChords });
  // The coach steps aside for a command whose result is to be seen, typed or tapped.
  const run = useCallback(
    (command: CoachCommand) => {
      runInStudio(command);
      if (leavesCoach(command)) setIsOpen(false);
    },
    [runInStudio],
  );
  const chat = useCoachChat({ context, songs: SONG_TITLES, run });
  const { greet } = chat;

  const open = useCallback(() => {
    greet();
    setIsOpen(true);
  }, [greet]);
  const close = useCallback(() => setIsOpen(false), []);
  const act = useCallback((action: CoachAction) => run(action.command), [run]);

  return useMemo(() => ({ isOpen, open, close, chat, act }), [isOpen, open, close, chat, act]);
};
