import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import {
  heard,
  isLikedIn,
  nextRecipe,
  NO_TASTE,
  skipped,
  withLike,
  type BeatTaste,
} from '@/domain/beatmaker/beatTaste';
import { beatSong, planBeat, type BeatPlan, type BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Random } from '@/domain/random/seededRandom';
import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import type { Song } from '@/domain/song/types';
import { reportProblem } from '@/platform/reportProblem';
import { fileBeatTasteStore, type BeatTasteStore } from '@/storage/beatTasteFile';

import { useTuneTake, type TuneTake } from './useTuneTake';

/** What a beat plays: its hook over and over, or the whole song from its intro. */
export type BeatPart = 'hook' | 'song';

/** A beat made for the person, as the screen shows it. */
export type MadeBeat = {
  readonly plan: BeatPlan;
  readonly song: Song;
  /** How many beats this visit has made, this one included. */
  readonly number: number;
  readonly isLiked: boolean;
};

type BeatMakerSpec = {
  /** The sounds to make beats of. Other recordings start over with a new beat. */
  readonly recordings: TakeRecordings;
  /** Given the code of the beat the person picked, to open in the studio. */
  readonly onOpen: (code: string) => void;
  /** Where the taste is kept. Read once, as the screen opens. */
  readonly store?: BeatTasteStore;
  /** Where the beats' styles and seeds come from; tests give a seeded one. Read once. */
  readonly random?: Random;
  /** The beat to make first, as a song the person picked to hear with their sounds. Read once. */
  readonly first?: BeatRecipe;
};

export type BeatMaker = {
  /** The beat made last, or undefined while the taste loads. */
  readonly beat: MadeBeat | undefined;
  readonly isPlaying: boolean;
  readonly togglePlay: () => void;
  /** What plays: the hook at first, which is where the person's sounds are heard at once. */
  readonly part: BeatPart;
  /** Plays the hook or the whole song, from the top. */
  readonly playPart: (part: BeatPart) => void;
  /** Makes another beat, and plays it. */
  readonly again: () => void;
  /** Remembers never to make this beat again, and makes another. */
  readonly skip: () => void;
  /** Likes the beat, so more like it come, or takes the like back. */
  readonly toggleLike: () => void;
  /** Opens the beat in the studio. */
  readonly open: () => void;
  /** A tune hummed or whistled, which every beat plays. */
  readonly tune: TuneTake;
};

/**
 * Makes songs of the person's recorded sounds, one after another, each in a genre and with a seed
 * picked by their taste, which is kept on the phone: what they like comes more often, what they
 * skip never again, and nothing heard of late comes back soon. Each plays its hook first, or the
 * whole song when asked. A tune hummed or whistled is the hook of every song.
 */
export const useBeatMaker = ({
  recordings,
  onOpen,
  store: givenStore = fileBeatTasteStore,
  random: givenRandom = Math.random,
  first: givenFirst,
}: BeatMakerSpec): BeatMaker => {
  const { getPlayer, listenForErrors } = usePlayer();
  const [{ store, random, first }] = useState(() => ({
    store: givenStore,
    random: givenRandom,
    first: givenFirst,
  }));
  const [taste, setTaste] = useState<BeatTaste>(NO_TASTE);
  const [made, setMade] = useState<{ plan: BeatPlan; number: number }>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [part, setPart] = useState<BeatPart>('hook');
  /** The taste as last changed, for actions that run before the screen shows the change. */
  const latestTaste = useRef(NO_TASTE);
  const isOnScreen = useRef(true);

  const remember = useCallback(
    (changed: BeatTaste) => {
      latestTaste.current = changed;
      setTaste(changed);
      store.save(changed).catch((error: unknown) => {
        reportProblem('Your taste in beats could not be saved.', error);
      });
    },
    [store],
  );

  // A tune is heard at once, over the beat.
  const playFromTop = useCallback(() => setIsPlaying(true), []);
  const tuneTake = useTuneTake({ onKept: playFromTop });
  const { tune } = tuneTake;
  const song = useMemo(
    () => made && beatSong(made.plan, recordings, tune),
    [made, recordings, tune],
  );

  // The beat plays from the top whenever it changes while it plays: another beat, a new tune, or
  // the hook for the whole song.
  const hookIndex = made?.plan.hookIndex ?? 0;
  useEffect(() => {
    if (song === undefined || !isPlaying) return;
    const mode = part === 'hook' ? 'pattern' : 'song';
    getPlayer()
      .play({ song, mode, editedPatternIndex: hookIndex, isMetronomeOn: false })
      .catch((error: unknown) => {
        reportProblem('The beat could not play.', error);
        if (isOnScreen.current) setIsPlaying(false);
      });
  }, [getPlayer, hookIndex, isPlaying, part, song]);

  const makeNext = useCallback(
    (from: BeatTaste, recipe?: BeatRecipe) => {
      const plan = planBeat(recipe ?? nextRecipe(from, random));
      remember(heard(from, plan));
      setMade((last) => ({ plan, number: (last?.number ?? 0) + 1 }));
      setIsPlaying(true);
    },
    [random, remember],
  );

  useEffect(() => {
    isOnScreen.current = true;
    store
      .load()
      .catch((error: unknown) => {
        reportProblem('Your taste in beats could not be read.', error);
        return NO_TASTE;
      })
      .then((loaded) => {
        if (isOnScreen.current) makeNext(loaded, first);
      })
      .catch((error: unknown) => reportProblem('A beat could not be made.', error));
    return () => {
      isOnScreen.current = false;
      getPlayer().stop();
    };
  }, [first, getPlayer, makeNext, store]);

  useEffect(() => listenForErrors(() => setIsPlaying(false)), [listenForErrors]);

  const stop = useCallback(() => {
    getPlayer().stop();
    setIsPlaying(false);
  }, [getPlayer]);

  /** The beat keeps quiet while a tune is recorded, so the microphone hears only the tune. */
  const { record: startTune } = tuneTake;
  const recordTune = useCallback(() => {
    stop();
    startTune();
  }, [startTune, stop]);

  const togglePlay = useCallback(() => {
    if (isPlaying) stop();
    else setIsPlaying(true);
  }, [isPlaying, stop]);

  const playPart = useCallback((chosen: BeatPart) => {
    setPart(chosen);
    setIsPlaying(true);
  }, []);

  const again = useCallback(() => {
    if (made !== undefined) makeNext(latestTaste.current);
  }, [made, makeNext]);

  const skip = useCallback(() => {
    if (made !== undefined) makeNext(skipped(latestTaste.current, made.plan));
  }, [made, makeNext]);

  const toggleLike = useCallback(() => {
    if (made === undefined) return;
    const { recipe } = made.plan;
    remember(withLike(latestTaste.current, recipe, !isLikedIn(latestTaste.current, recipe)));
  }, [made, remember]);

  const open = useCallback(() => {
    if (song === undefined) return;
    stop();
    onOpen(writeSongCode(song));
  }, [onOpen, song, stop]);

  const beat = made && song && { ...made, song, isLiked: isLikedIn(taste, made.plan.recipe) };
  return {
    beat,
    isPlaying,
    togglePlay,
    part,
    playPart,
    again,
    skip,
    toggleLike,
    open,
    tune: { ...tuneTake, record: recordTune },
  };
};
