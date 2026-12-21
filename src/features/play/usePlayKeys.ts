import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import type { HeldNote } from '@/audio/player/songPlayer';
import type { MidiNote } from '@/domain/music/notes';
import { DEFAULT_VELOCITY } from '@/domain/song/defaults';
import type { InstrumentChannel, Song } from '@/domain/song/types';
import { reportProblem } from '@/platform/reportProblem';

/** One note sounding: which finger, or which note of a take played back, holds it. */
export type Voice = {
  /** Counts every note started, so each has its own, even on a key pressed again. */
  readonly id: number;
  readonly midi: MidiNote;
};

type PlayKeysSpec = {
  /** The song the keys play in: its one channel is the instrument. */
  readonly song: Song;
  readonly channel: InstrumentChannel;
  /** Told as a note starts and as it ends, for the trail of light and a take to follow. */
  readonly onStart?: (voice: Voice) => void;
  readonly onEnd?: (voice: Voice) => void;
};

export type PlayKeys = {
  /** The keys sounding now, each lit while any finger holds it. */
  readonly sounding: ReadonlySet<MidiNote>;
  /** A finger landed on a key. */
  readonly touchDown: (touch: number, midi: MidiNote) => void;
  /** A finger moved: onto another key it plays that one, as a glissando; off the keys it stops. */
  readonly touchMove: (touch: number, midi: MidiNote | undefined) => void;
  /** A finger lifted, or the system took the touch away. */
  readonly touchUp: (touch: number) => void;
  /** Lets every key go, as when the instrument changes or the screen closes. */
  readonly releaseAll: () => void;
};

type Holding = { readonly voice: Voice; readonly note: HeldNote };

/**
 * The play screen's keys as an instrument: each finger holds its own note for as long as it stays
 * on the key, several at once for a chord, and a finger sliding across plays each key it reaches.
 * The instrument's sounds load as the screen opens, so the first key sounds at once.
 */
export const usePlayKeys = ({ song, channel, onStart, onEnd }: PlayKeysSpec): PlayKeys => {
  const { getPlayer } = usePlayer();
  const holding = useRef(new Map<number, Holding>());
  const voices = useRef(0);
  const [sounding, setSounding] = useState<ReadonlySet<MidiNote>>(new Set());
  const listeners = useRef({ onStart, onEnd });
  useLayoutEffect(() => {
    listeners.current = { onStart, onEnd };
  });

  const showSounding = useCallback(() => {
    setSounding(new Set([...holding.current.values()].map((held) => held.voice.midi)));
  }, []);

  const start = useCallback(
    (touch: number, midi: MidiNote) => {
      voices.current += 1;
      const voice = { id: voices.current, midi };
      const note = getPlayer().holdNote({ song, channel, midi, velocity: DEFAULT_VELOCITY });
      holding.current.set(touch, { voice, note });
      listeners.current.onStart?.(voice);
    },
    [getPlayer, song, channel],
  );

  const end = useCallback((touch: number) => {
    const held = holding.current.get(touch);
    if (held === undefined) return;
    holding.current.delete(touch);
    held.note.release();
    listeners.current.onEnd?.(held.voice);
  }, []);

  const touchDown = useCallback(
    (touch: number, midi: MidiNote) => {
      end(touch);
      start(touch, midi);
      showSounding();
    },
    [end, start, showSounding],
  );

  const touchMove = useCallback(
    (touch: number, midi: MidiNote | undefined) => {
      const held = holding.current.get(touch);
      if (held?.voice.midi === midi) return;
      // A finger that moves onto the keys from off them plays only once it lands again.
      if (held === undefined) return;
      end(touch);
      if (midi !== undefined) start(touch, midi);
      showSounding();
    },
    [end, start, showSounding],
  );

  const touchUp = useCallback(
    (touch: number) => {
      end(touch);
      showSounding();
    },
    [end, showSounding],
  );

  const releaseAll = useCallback(() => {
    [...holding.current.keys()].forEach(end);
    showSounding();
  }, [end, showSounding]);

  // The sounds load as the screen opens and whenever the instrument changes.
  useEffect(() => {
    getPlayer()
      .prepare(song)
      .catch((error: unknown) =>
        reportProblem('The play screen could not load its sounds.', error),
      );
  }, [getPlayer, song]);

  // Keys held as the instrument changes or the screen closes are let go.
  useEffect(() => releaseAll, [releaseAll, channel]);

  return { sounding, touchDown, touchMove, touchUp, releaseAll };
};
