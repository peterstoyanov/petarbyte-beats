import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  nextDrumStep,
  recordHit,
  setDrumStep,
  type HitPlace,
} from '@/domain/editing/drumStepEdits';
import { copyFirstBar } from '@/domain/editing/firstBarEdits';
import {
  appendToArrangement,
  arrangementForSongMode,
  moveInArrangement,
  removeFromArrangement,
} from '@/domain/editing/arrangementEdits';
import { recordEdit, redo, startHistory, undo, type History } from '@/domain/editing/history';
import { setMasterValue, type MasterSetting } from '@/domain/editing/channelSettingsEdits';
import { setKey } from '@/domain/editing/keyEdits';
import {
  addPattern,
  deletePattern,
  duplicatePattern,
  renamePattern,
  type PatternAdded,
  type PatternRenamed,
} from '@/domain/editing/patternListEdits';
import { setPatternBars } from '@/domain/editing/patternLengthEdits';
import { toggleMute, toggleSolo } from '@/domain/editing/muteEdits';
import {
  clearNotes,
  recordNote,
  replaceNotes,
  setVelocityAt,
  transposeNotes,
  type NotePlace,
  type NoteReplacement,
  type NoteTrack,
  type Transposition,
  type VelocityEdit,
} from '@/domain/editing/noteEdits';
import { setSwing, setTempo } from '@/domain/editing/tempoEdits';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import type { BarCount, Steps } from '@/domain/song/limits';
import type { PitchClass } from '@/domain/music/notes';
import type { ScaleName } from '@/domain/music/scales';
import { editedPattern } from '@/domain/song/timing';
import type { DrumStep, Pattern, Song } from '@/domain/song/types';

import { useChannelEdits, type ChannelEditor } from './useChannelEdits';

export type StepTap = {
  readonly channelId: ChannelId;
  readonly step: Steps;
  /** A long press sets a loud hit, as Shift and a click does in the web studio. */
  readonly isLoud: boolean;
};

export type SongEditor = ChannelEditor & {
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
  /** Sets the tempo; tempos set by one round of tapping it, as its number says, undo as one. */
  readonly setTempo: (bpm: number, gesture?: number) => void;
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
  /** Adds an empty pattern as long as the one on screen, and shows it; false when full. */
  readonly addPattern: () => boolean;
  /** Adds a copy of the pattern on screen and shows it; false when full. */
  readonly duplicatePattern: () => boolean;
  /** Deletes a pattern by name, so a pattern the song moved on to is not the one deleted. */
  readonly deletePattern: (patternName: PatternName) => void;
  /** Renames a pattern by its name, which the screen had when the rename began. */
  readonly renamePattern: (patternName: PatternName, text: string) => PatternRenamed['status'];
  /** Makes the pattern on screen longer or shorter. */
  readonly setPatternBars: (bars: BarCount) => void;
  readonly appendToArrangement: (name: PatternName) => void;
  readonly removeFromArrangement: (position: number) => void;
  readonly moveInArrangement: (from: number, to: number) => void;
  /** Gives an empty arrangement every pattern once, as choosing song mode does. */
  readonly fillArrangement: () => void;
  readonly setKey: (root: PitchClass, scale: ScaleName) => void;
  /**
   * Puts in a whole song read from its code, keeping the pattern on screen if it still has it.
   * Songs put in with the same merging kind in a row, as one session of editing the code, undo
   * as one.
   */
  readonly replaceSong: (song: Song, mergingKind: string) => void;
  /** Copies a channel's first bar into every bar of the pattern on screen, as "Bar 1 to all". */
  readonly copyFirstBar: (channelId: ChannelId) => void;
  /**
   * Records a hit played now on a drum; a step already hit stays as it is, as in the web. What
   * one take of recording, as its number says, records undoes as one.
   */
  readonly recordHit: (place: HitPlace, take: number) => void;
  /**
   * Records a note played now, one step long; a note of its pitch already sounding there stays.
   * What one take records undoes as one.
   */
  readonly recordNote: (place: NotePlace, take: number) => void;
  /** Sets the master volume, reverb or delay; changes made by one gesture undo as one. */
  readonly setMasterValue: (setting: MasterSetting, value: number, gesture?: number) => void;
};

/** The merging kind of one gesture's velocity edits, so a whole drag of the lane undoes as one. */
const velocityGesture = (gesture: number): string => `velocity:${gesture}`;

/** The merging kind of one take of recording, so a whole take undoes as one. */
const recordingTake = (take: number): string => `record:${take}`;

/** The merging kind of one gesture on a master control. */
const masterGesture = (setting: MasterSetting, gesture: number): string =>
  `master:${setting}:${gesture}`;

/** The song being edited in the studio, and the edits the studio can make to it. */
export const useSongEditor = (initialSong: Song): SongEditor => {
  const [history, setHistory] = useState<History<Song>>(() => startHistory(initialSong));
  const song = history.present;
  /** Records an edit of the latest song; edits of one merging kind in a row undo as one. */
  const setSong = useCallback((change: (latest: Song) => Song, mergingKind?: string) => {
    setHistory((latest) => recordEdit(latest, change(latest.present), mergingKind));
  }, []);
  const [editedPatternIndex, setEditedPatternIndex] = useState(0);
  /** An undone pattern can leave the index past the end; the last pattern shows then. */
  const shownIndex = Math.min(editedPatternIndex, song.patterns.length - 1);
  /** The song as last drawn, so a tap can tell what the step it lands on turns into. */
  const shownSong = useRef(song);
  const shownPatternIndex = useRef(editedPatternIndex);

  // Before the next event can arrive, so two quick taps on one step do not both read the old one.
  useLayoutEffect(() => {
    shownSong.current = song;
    shownPatternIndex.current = shownIndex;
  }, [song, shownIndex]);

  const replaceSong = useCallback(
    (next: Song, mergingKind: string) => {
      const shownName = editedPattern(shownSong.current, shownPatternIndex.current).name;
      setSong(() => next, mergingKind);
      setEditedPatternIndex(indexOfPattern(next, shownName) ?? 0);
    },
    [setSong],
  );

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

  /** Applies an edit that may add a pattern, and shows the pattern it added. */
  const addWith = useCallback(
    (make: (song: Song) => PatternAdded): boolean => {
      const result = make(shownSong.current);
      if (result.status !== 'added') return false;
      setSong((latest) => {
        const again = make(latest);
        return again.status === 'added' ? again.song : latest;
      });
      setEditedPatternIndex(result.index);
      return true;
    },
    [setSong],
  );

  const patternEdits = useMemo(
    () => ({
      addPattern: () =>
        addWith((latest) =>
          addPattern(latest, editedPattern(latest, shownPatternIndex.current).bars),
        ),
      duplicatePattern: () =>
        addWith((latest) => duplicatePattern(latest, shownPatternIndex.current)),
      deletePattern: (patternName: PatternName) => {
        const index = indexOfPattern(shownSong.current, patternName);
        if (index === undefined || shownSong.current.patterns.length < 2) return;
        setSong((latest) => {
          const latestIndex = indexOfPattern(latest, patternName);
          return latestIndex === undefined ? latest : deletePattern(latest, latestIndex);
        });
        setEditedPatternIndex(Math.max(0, index - 1));
      },
      renamePattern: (patternName: PatternName, text: string): PatternRenamed['status'] => {
        const index = indexOfPattern(shownSong.current, patternName);
        if (index === undefined) return 'invalid';
        const result = renamePattern(shownSong.current, index, text);
        if (result.status === 'renamed') {
          setSong((latest) => {
            const latestIndex = indexOfPattern(latest, patternName);
            if (latestIndex === undefined) return latest;
            const again = renamePattern(latest, latestIndex, text);
            return again.status === 'renamed' ? again.song : latest;
          });
        }
        return result.status;
      },
      copyFirstBar: (channelId: ChannelId) => {
        const name = editedPattern(shownSong.current, shownPatternIndex.current).name;
        setSong((latest) => copyFirstBar(latest, name, channelId));
      },
      setPatternBars: (bars: BarCount) => {
        const name = editedPattern(shownSong.current, shownPatternIndex.current).name;
        setSong((latest) => setPatternBars(latest, name, bars));
      },
    }),
    [addWith, setSong],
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
      setTempo: (bpm: number, gesture?: number) =>
        setSong(
          (latest) => setTempo(latest, bpm),
          gesture === undefined ? undefined : `tempo:${gesture}`,
        ),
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
      appendToArrangement: edit(appendToArrangement),
      removeFromArrangement: edit(removeFromArrangement),
      moveInArrangement: (from: number, to: number) =>
        setSong((latest) => moveInArrangement(latest, from, to)),
      fillArrangement: () => setSong(arrangementForSongMode),
      setKey: (root: PitchClass, scale: ScaleName) =>
        setSong((latest) => setKey(latest, root, scale)),
      recordHit: (place: HitPlace, take: number) =>
        setSong((latest) => recordHit(latest, place), recordingTake(take)),
      recordNote: (place: NotePlace, take: number) =>
        setSong((latest) => recordNote(latest, place), recordingTake(take)),
      setMasterValue: (setting: MasterSetting, value: number, gesture?: number) =>
        setSong(
          (latest) => setMasterValue(latest, setting, value),
          gesture === undefined ? undefined : masterGesture(setting, gesture),
        ),
    };
  }, [setSong]);

  const channelEdits = useChannelEdits(setSong, shownSong);

  return {
    song,
    pattern: editedPattern(song, shownIndex),
    editedPatternIndex: shownIndex,
    showPattern,
    replaceSong,
    tapStep,
    transposeNotes: transpose,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    ...edits,
    ...patternEdits,
    ...channelEdits,
  };
};

const indexOfPattern = (song: Song, name: PatternName): number | undefined => {
  const index = song.patterns.findIndex((pattern) => pattern.name === name);
  return index === -1 ? undefined : index;
};
