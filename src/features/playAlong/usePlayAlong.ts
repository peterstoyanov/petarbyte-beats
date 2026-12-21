import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

import { usePlayer } from '@/audio/player/PlayerProvider';
import type { HeldNote } from '@/audio/player/songPlayer';
import type { MidiNote } from '@/domain/music/notes';
import { keysSong } from '@/domain/play/take';
import type { Chart, ChartNote } from '@/domain/playAlong/chart';
import {
  advanceGame,
  isGameOver,
  pressKey,
  startGame,
  WINDOWS,
  type Game,
  type GameMode,
  type Judgement,
} from '@/domain/playAlong/game';
import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MIXER } from '@/domain/song/defaults';
import { requireChannelId } from '@/domain/song/ids';
import type { InstrumentChannel, Song } from '@/domain/song/types';
import type { InstrumentId } from '@/domain/sounds/catalog';
import { usePlayKeys, type PlayKeys, type Voice } from '@/features/play/usePlayKeys';

/** The orchestra playing along, softly, on a channel of its own. */
const GUIDE_CHANNEL = requireChannelId('orchestra');
const GUIDE_VOLUME = 0.32;
const GUIDE_VELOCITY = 0.7;
/** A key glows this long before its note reaches it, so the eye finds it in time. */
const HINT_SECONDS = 0.35;
/** The falling notes drawn: those due within this many seconds, and a little after they pass. */
const AHEAD_SECONDS = 4;
const BEHIND_SECONDS = 0.6;
/** The last note rings out this long before the results. */
const TAIL_SECONDS = 0.8;
const MS_PER_SECOND = 1000;

/** Where a game of Play along stands. */
export type Phase = 'ready' | 'playing' | 'done';

/** What the last key pressed did, shown for a moment where the notes land. */
export type Feedback = {
  /** Counts the presses, so the same word twice shows twice. */
  readonly id: number;
  readonly kind: Judgement | 'wrong';
};

type PlayAlongSpec = {
  readonly chart: Chart;
  /** What the keys play on. */
  readonly channel: InstrumentChannel;
  /** What the orchestra plays the theme on, when it plays along. */
  readonly guide: InstrumentId;
  /** Told once every note has been played or passed and the last has rung out. */
  readonly onDone: (game: Game) => void;
};

export type PlayAlong = {
  readonly phase: Phase;
  /** How the music goes in the game started last. */
  readonly mode: GameMode;
  readonly game: Game;
  /** The music's time, in seconds from the first beat, on the UI thread for the falling notes. */
  readonly songTime: SharedValue<number>;
  /** The beats left to count in, or undefined once the music has begun. */
  readonly countIn: number | undefined;
  /** The notes to draw, by their places in the chart: from the first to before the last. */
  readonly shown: { readonly from: number; readonly to: number };
  /** The keys whose notes are about to land, to glow. */
  readonly hinted: ReadonlySet<MidiNote>;
  readonly feedback: Feedback | undefined;
  readonly keys: PlayKeys;
  /** Starts a game from the count-in, the music going as asked. */
  readonly start: (mode: GameMode) => void;
  readonly stop: () => void;
};

const sameSet = (a: ReadonlySet<MidiNote>, b: ReadonlySet<MidiNote>) =>
  a.size === b.size && [...a].every((midi) => b.has(midi));

/** The notes to draw at a time: due soon or only just passed. */
const shownAt = (notes: readonly ChartNote[], time: number) => {
  const from = notes.findIndex((note) => note.start + note.seconds > time - BEHIND_SECONDS);
  if (from === -1) return { from: notes.length, to: notes.length };
  const after = notes.findIndex((note) => note.start > time + AHEAD_SECONDS);
  return { from, to: after === -1 ? notes.length : after };
};

/**
 * A game of Play along. The music runs on the phone's frame clock: a bar is counted in, then the
 * notes fall in time, or wait at each note until it is played. Every key sounds, and the one that
 * plays a note is judged as it lands. Played in time, the orchestra plays the theme softly along.
 */
export const usePlayAlong = ({ chart, channel, guide, onDone }: PlayAlongSpec): PlayAlong => {
  const { getPlayer } = usePlayer();
  const guideChannel = useMemo<InstrumentChannel>(
    () => ({
      ...createInstrumentChannel(GUIDE_CHANNEL, guide),
      mixer: { ...DEFAULT_MIXER, volume: GUIDE_VOLUME },
    }),
    [guide],
  );
  const song = useMemo<Song>(
    () => ({ ...keysSong(channel), channels: [channel, guideChannel] }),
    [channel, guideChannel],
  );
  const countInSeconds = chart.countInBeats * chart.beatSeconds;

  const [phase, setPhase] = useState<Phase>('ready');
  const [mode, setMode] = useState<GameMode>('wait');
  const phaseRef = useRef<Phase>('ready');
  const [game, setGame] = useState<Game>(() => startGame(chart, 'wait'));
  const gameRef = useRef<Game>(game);
  const songTime = useSharedValue(-countInSeconds);
  const [countIn, setCountIn] = useState<number | undefined>(undefined);
  const [shown, setShown] = useState(() => shownAt(chart.notes, -countInSeconds));
  const [hinted, setHinted] = useState<ReadonlySet<MidiNote>>(new Set());
  const [feedback, setFeedback] = useState<Feedback | undefined>(undefined);
  const presses = useRef(0);
  const guideNotes = useRef(new Set<HeldNote>());
  const guideTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  const enter = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const onStart = useCallback(
    (voice: Voice) => {
      const current = gameRef.current;
      // A key played during the count-in or after the end only sounds.
      if (phaseRef.current !== 'playing' || current.time < -WINDOWS.good) return;
      const { game: next, press } = pressKey(current, chart, voice.midi);
      gameRef.current = next;
      setGame(next);
      presses.current += 1;
      setFeedback({ id: presses.current, kind: press.kind === 'note' ? press.judgement : 'wrong' });
    },
    [chart],
  );
  const keys = usePlayKeys({ song, channel, onStart });

  const silenceGuide = useCallback(() => {
    guideTimers.current.forEach(clearTimeout);
    guideTimers.current = [];
    guideNotes.current.forEach((note) => note.release());
    guideNotes.current.clear();
  }, []);

  const playGuide = useCallback(
    (note: ChartNote) => {
      const held = getPlayer().holdNote({
        song,
        channel: guideChannel,
        midi: note.midi,
        velocity: GUIDE_VELOCITY,
      });
      guideNotes.current.add(held);
      guideTimers.current.push(
        setTimeout(() => {
          held.release();
          guideNotes.current.delete(held);
        }, note.seconds * MS_PER_SECOND),
      );
    },
    [getPlayer, song, guideChannel],
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    let last = performance.now();
    let guided = 0;
    let shownNow = shownAt(chart.notes, gameRef.current.time);
    let hintedNow: ReadonlySet<MidiNote> = new Set();
    let countNow: number | undefined;
    const tick = () => {
      const now = performance.now();
      const before = gameRef.current;
      const next = advanceGame(before, chart, before.time + (now - last) / MS_PER_SECOND);
      last = now;
      gameRef.current = next;
      songTime.set(next.time);
      if (next.judged !== before.judged) setGame(next);

      if (mode === 'in-time') {
        for (let note = chart.notes[guided]; note !== undefined && note.start <= next.time;) {
          playGuide(note);
          guided += 1;
          note = chart.notes[guided];
        }
      }
      const count = next.time < 0 ? Math.ceil(-next.time / chart.beatSeconds) : undefined;
      if (count !== countNow) {
        countNow = count;
        setCountIn(count);
      }
      const showing = shownAt(chart.notes, next.time);
      if (showing.from !== shownNow.from || showing.to !== shownNow.to) {
        shownNow = showing;
        setShown(showing);
      }
      const glowing = new Set(
        chart.notes
          .filter(
            (note) =>
              next.judged[note.index] === undefined &&
              note.start - next.time <= HINT_SECONDS &&
              note.start - next.time >= -WINDOWS.good,
          )
          .map((note) => note.midi),
      );
      if (!sameSet(glowing, hintedNow)) {
        hintedNow = glowing;
        setHinted(glowing);
      }
      if (isGameOver(next) && next.time >= chart.seconds + TAIL_SECONDS) {
        enter('done');
        done.current(next);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, chart, mode, songTime, playGuide, enter]);

  const start = useCallback(
    (asked: GameMode) => {
      silenceGuide();
      setMode(asked);
      const fresh = { ...startGame(chart, asked), time: -countInSeconds };
      gameRef.current = fresh;
      setGame(fresh);
      songTime.set(fresh.time);
      setShown(shownAt(chart.notes, fresh.time));
      setFeedback(undefined);
      enter('playing');
    },
    [chart, countInSeconds, songTime, silenceGuide, enter],
  );

  const stop = useCallback(() => {
    silenceGuide();
    keys.releaseAll();
    setCountIn(undefined);
    setHinted(new Set());
    enter('ready');
  }, [silenceGuide, keys, enter]);

  // Nothing plays on once the screen closes.
  useEffect(() => silenceGuide, [silenceGuide]);

  return { phase, mode, game, songTime, countIn, shown, hinted, feedback, keys, start, stop };
};
