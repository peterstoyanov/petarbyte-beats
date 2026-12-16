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
import { beatSong, planBeat, type BeatPlan } from '@/domain/beatmaker/makeBeat';
import type { Random } from '@/domain/beatmaker/seededRandom';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import type { Song } from '@/domain/song/types';
import { reportProblem } from '@/platform/reportProblem';
import { fileBeatTasteStore, type BeatTasteStore } from '@/storage/beatTasteFile';

import { useTuneTake, type TuneTake } from './useTuneTake';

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
};

export type BeatMaker = {
  /** The beat made last, or undefined while the taste loads. */
  readonly beat: MadeBeat | undefined;
  readonly isPlaying: boolean;
  readonly togglePlay: () => void;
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
 * Makes beats of the person's recorded sounds, one after another, each in a style and with a seed
 * picked by their taste, which is kept on the phone: what they like comes more often, what they
 * skip never again, and nothing heard of late comes back soon. A tune hummed or whistled plays
 * over every beat.
 */
export const useBeatMaker = ({
  recordings,
  onOpen,
  store: givenStore = fileBeatTasteStore,
  random: givenRandom = Math.random,
}: BeatMakerSpec): BeatMaker => {
  const { getPlayer, listenForErrors } = usePlayer();
  const [{ store, random }] = useState(() => ({ store: givenStore, random: givenRandom }));
  const [taste, setTaste] = useState<BeatTaste>(NO_TASTE);
  const [made, setMade] = useState<{ plan: BeatPlan; number: number }>();
  const [isPlaying, setIsPlaying] = useState(false);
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

  // The beat plays from the top whenever it changes while it plays: another beat, or a new tune.
  useEffect(() => {
    if (song === undefined || !isPlaying) return;
    getPlayer()
      .play({ song, mode: 'pattern', editedPatternIndex: 0, isMetronomeOn: false })
      .catch((error: unknown) => {
        reportProblem('The beat could not play.', error);
        if (isOnScreen.current) setIsPlaying(false);
      });
  }, [getPlayer, isPlaying, song]);

  const makeNext = useCallback(
    (from: BeatTaste) => {
      const plan = planBeat(nextRecipe(from, random));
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
        if (isOnScreen.current) makeNext(loaded);
      })
      .catch((error: unknown) => reportProblem('A beat could not be made.', error));
    return () => {
      isOnScreen.current = false;
      getPlayer().stop();
    };
  }, [getPlayer, makeNext, store]);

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
    again,
    skip,
    toggleLike,
    open,
    tune: { ...tuneTake, record: recordTune },
  };
};
