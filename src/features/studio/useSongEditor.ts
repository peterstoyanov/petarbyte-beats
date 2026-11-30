import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { nextDrumStep, setDrumStep } from '@/domain/editing/drumStepEdits';
import { recordEdit, redo, startHistory, undo, type History } from '@/domain/editing/history';
import { toggleMute, toggleSolo } from '@/domain/editing/muteEdits';
import {
  clearNotes,
  replaceNotes,
  setVelocityAt,
  transposeNotes,
  type NoteReplacement,
  type NoteTrack,
  type Transposition,
  type VelocityEdit,
} from '@/domain/editing/noteEdits';
import { setSwing, setTempo } from '@/domain/editing/tempoEdits';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import { editedPattern } from '@/domain/song/timing';
import type { DrumStep, Pattern, Song } from '@/domain/song/types';

export type StepTap = {
  readonly channelId: ChannelId;
  readonly step: Steps;
  /** A long press sets a loud hit, as Shift and a click does in the web studio. */
  readonly isLoud: boolean;
};

export type SongEditor = {
  readonly song: Song;
  /** The pattern on screen, which the channel rack shows and edits. */
  readonly pattern: Pattern;
  readonly editedPatternIndex: number;
  /** Puts a pattern on screen, as when the song moves on to it while it plays. */
  readonly showPattern: (name: PatternName) => void;
  /** Turns a drum step on or off in the pattern on screen, and says what it became. */
  readonly tapStep: (tap: StepTap) => DrumStep;
  readonly toggleMute: (channelId: ChannelId) => void;
  readonly toggleSolo: (channelId: ChannelId) => void;
  readonly setTempo: (bpm: number) => void;
  readonly setSwing: (swing: number) => void;
  /** Takes notes out of an instrument's track and puts notes in, as the piano roll does. */
  readonly replaceNotes: (replacement: NoteReplacement) => void;
  /**
   * Sets how hard the notes starting on a step play, as the velocity lane does. Edits made by one
   * gesture of the lane, as its number says, undo as one; without a number each undoes alone.
   */
  readonly setVelocityAt: (edit: VelocityEdit, gesture?: number) => void;
  /**
   * Moves a track's notes up or down; says false, and moves nothing, when a note would leave the
   * instrument's range.
   */
  readonly transposeNotes: (transposition: Transposition) => boolean;
  readonly clearNotes: (track: NoteTrack) => void;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** Steps back through the edits, as the web studio's Ctrl Z does, and forward again. */
  readonly undo: () => void;
  readonly redo: () => void;
};

/** The merging kind of one gesture's velocity edits, so a whole drag of the lane undoes as one. */
const velocityGesture = (gesture: number): string => `velocity:${gesture}`;

/** The song being edited in the studio, and the edits the studio can make to it. */
export const useSongEditor = (initialSong: Song): SongEditor => {
  const [history, setHistory] = useState<History<Song>>(() => startHistory(initialSong));
  const song = history.present;
  /** Records an edit of the latest song; edits of one merging kind in a row undo as one. */
  const setSong = useCallback((change: (latest: Song) => Song, mergingKind?: string) => {
    setHistory((latest) => recordEdit(latest, change(latest.present), mergingKind));
  }, []);
  const [editedPatternIndex, setEditedPatternIndex] = useState(0);
  /** The song as last drawn, so a tap can tell what the step it lands on turns into. */
  const shownSong = useRef(song);
  const shownPatternIndex = useRef(editedPatternIndex);

  // Before the next event can arrive, so two quick taps on one step do not both read the old one.
  useLayoutEffect(() => {
    shownSong.current = song;
    shownPatternIndex.current = editedPatternIndex;
  }, [song, editedPatternIndex]);

  const showPattern = useCallback((name: PatternName) => {
    const index = shownSong.current.patterns.findIndex((pattern) => pattern.name === name);
    if (index >= 0) setEditedPatternIndex(index);
  }, []);

  const tapStep = useCallback(
    ({ channelId, step, isLoud }: StepTap): DrumStep => {
      const pattern = editedPattern(shownSong.current, shownPatternIndex.current);
      const current = pattern.hits[channelId]?.[step] ?? 0;
      const value = nextDrumStep(current, { isLoud });
      setSong((latest) => setDrumStep(latest, { pattern: pattern.name, channelId, step, value }));
      return value;
    },
    [setSong],
  );

  const transpose = useCallback(
    (transposition: Transposition): boolean => {
      const result = transposeNotes(shownSong.current, transposition);
      if (result.status === 'out-of-range') return false;
      setSong((latest) => {
        const again = transposeNotes(latest, transposition);
        return again.status === 'moved' ? again.song : latest;
      });
      return true;
    },
    [setSong],
  );

  // setSong never changes, so these keep their identity and memoized rows do not redraw.
  const edits = useMemo(() => {
    const edit =
      <Argument>(change: (song: Song, argument: Argument) => Song) =>
      (argument: Argument) =>
        setSong((latest) => change(latest, argument));
    return {
      toggleMute: edit(toggleMute),
      toggleSolo: edit(toggleSolo),
      setTempo: edit(setTempo),
      setSwing: edit(setSwing),
      replaceNotes: edit(replaceNotes),
      setVelocityAt: (velocityEdit: VelocityEdit, gesture?: number) =>
        setSong(
          (latest) => setVelocityAt(latest, velocityEdit),
          gesture === undefined ? undefined : velocityGesture(gesture),
        ),
      clearNotes: edit(clearNotes),
      undo: () => setHistory(undo),
      redo: () => setHistory(redo),
    };
  }, [setSong]);

  return {
    song,
    pattern: editedPattern(song, editedPatternIndex),
    editedPatternIndex,
    showPattern,
    tapStep,
    transposeNotes: transpose,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    ...edits,
  };
};
