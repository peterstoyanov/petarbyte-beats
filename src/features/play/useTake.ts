import { useCallback, useEffect, useRef, useState } from 'react';

import type { MidiNote } from '@/domain/music/notes';
import {
  EMPTY_TAKE,
  finishTake,
  LONGEST_TAKE_SECONDS,
  pressInTake,
  releaseInTake,
  type PlayedNote,
  type Take,
} from '@/domain/play/take';

/** How often the time recorded is shown anew. */
const CLOCK_MS = 250;
const MS_PER_SECOND = 1000;
/** Touches that are not fingers: the notes of a take played back, counted down from here. */
const PLAYBACK_TOUCHES = -1;

/** Where the take stands. */
export type TakeState =
  | { readonly status: 'idle' }
  | { readonly status: 'recording'; readonly seconds: number }
  | { readonly status: 'kept'; readonly notes: readonly PlayedNote[]; readonly seconds: number };

/** What the take plays its notes back through: the keys, as fingers would. */
export type TakeKeys = {
  readonly touchDown: (touch: number, midi: MidiNote) => void;
  readonly touchUp: (touch: number) => void;
};

export type TakeRecorder = {
  readonly state: TakeState;
  readonly isListening: boolean;
  readonly record: () => void;
  readonly stop: () => void;
  /** Plays the take back as it was played, through the keys, which light as they did. */
  readonly listen: (keys: TakeKeys) => void;
  /** Stops playing the take back, letting go the keys it holds. */
  readonly stopListening: (keys: TakeKeys) => void;
  /** Told of every key that goes down or comes up, to keep while recording. */
  readonly keyDown: (midi: MidiNote) => void;
  readonly keyUp: (midi: MidiNote) => void;
};

const nowSeconds = () => performance.now() / MS_PER_SECOND;

/**
 * Records what is played on the keys, timed as it was played, up to three minutes, and plays it
 * back through the same keys. Only the notes are kept, in memory, until the take opens in the
 * studio or another is recorded.
 */
export const useTake = (): TakeRecorder => {
  const [state, setState] = useState<TakeState>({ status: 'idle' });
  const [isListening, setIsListening] = useState(false);
  const take = useRef<Take>(EMPTY_TAKE);
  const startedAt = useRef<number | undefined>(undefined);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** How many notes the take played back has, so stopping lets each of them go. */
  const playedBack = useRef(0);

  const stop = useCallback(() => {
    const started = startedAt.current;
    if (started === undefined) return;
    const seconds = nowSeconds() - started;
    const notes = finishTake(take.current, seconds);
    startedAt.current = undefined;
    take.current = EMPTY_TAKE;
    setState({ status: 'kept', notes, seconds });
  }, []);

  const record = useCallback(() => {
    take.current = EMPTY_TAKE;
    startedAt.current = nowSeconds();
    setState({ status: 'recording', seconds: 0 });
  }, []);

  // The clock runs while recording, and the take ends itself at its longest.
  const isRecording = state.status === 'recording';
  useEffect(() => {
    if (!isRecording) return;
    const clock = setInterval(() => {
      const started = startedAt.current;
      if (started === undefined) return;
      const seconds = nowSeconds() - started;
      if (seconds >= LONGEST_TAKE_SECONDS) stop();
      else setState({ status: 'recording', seconds });
    }, CLOCK_MS);
    return () => clearInterval(clock);
  }, [isRecording, stop]);

  const keyDown = useCallback((midi: MidiNote) => {
    const started = startedAt.current;
    if (started !== undefined)
      take.current = pressInTake(take.current, midi, nowSeconds() - started);
  }, []);

  const keyUp = useCallback((midi: MidiNote) => {
    const started = startedAt.current;
    if (started !== undefined) {
      take.current = releaseInTake(take.current, midi, nowSeconds() - started);
    }
  }, []);

  const stopListening = useCallback(({ touchUp }: TakeKeys) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    for (let index = 0; index < playedBack.current; index++) touchUp(PLAYBACK_TOUCHES - index);
    playedBack.current = 0;
    setIsListening(false);
  }, []);

  const notes = state.status === 'kept' ? state.notes : undefined;
  const listen = useCallback(
    (keys: TakeKeys) => {
      if (notes === undefined || notes.length === 0) return;
      stopListening(keys);
      const { touchDown, touchUp } = keys;
      playedBack.current = notes.length;
      const first = notes[0]?.startSeconds ?? 0;
      const at = (seconds: number) => (seconds - first) * MS_PER_SECOND;
      notes.forEach((note, index) => {
        const touch = PLAYBACK_TOUCHES - index;
        timers.current.push(
          setTimeout(() => touchDown(touch, note.midi), at(note.startSeconds)),
          setTimeout(() => touchUp(touch), at(note.startSeconds + note.seconds)),
        );
      });
      const last = Math.max(...notes.map((note) => note.startSeconds + note.seconds));
      timers.current.push(setTimeout(() => setIsListening(false), at(last)));
      setIsListening(true);
    },
    [notes, stopListening],
  );

  // Nothing plays on once the screen closes.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return { state, isListening, record, stop, listen, stopListening, keyDown, keyUp };
};
