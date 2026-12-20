import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { usePlayer } from '@/audio/player/PlayerProvider';
import type { PlaybackSettings, PlayOutcome } from '@/audio/player/songPlayer';
import type { MidiNote } from '@/domain/music/notes';
import type { PlayMode } from '@/domain/playback/scheduleSteps';
import { steppedTo, type PatternStep, type StepMove } from '@/domain/playback/stepping';
import { createChannel } from '@/domain/song/channels';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import { requireChannelId } from '@/domain/song/ids';
import { stepCount } from '@/domain/song/limits';
import { editedPattern } from '@/domain/song/timing';
import type {
  Channel,
  DrumChannel,
  DrumStep,
  InstrumentChannel,
  Pattern,
  Song,
} from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import { previewPhrase } from '@/domain/sounds/previewPhrase';
import { standInFor, type YourSound } from '@/domain/sounds/yourSound';
import { useMessages } from '@/features/language/LanguageProvider';
import { useNotice } from '@/features/notice/useNotice';
import { reportProblem } from '@/platform/reportProblem';

import { STUDIO_MESSAGES } from './studioMessages';

type StudioWords = (typeof STUDIO_MESSAGES)['en'];

/** What the studio says when a song plays without some of its sounds. */
const outcomeNotice = (outcome: PlayOutcome, words: StudioWords): string | undefined => {
  if (outcome === 'playing-without-piano') return words.pianoMissing;
  if (outcome === 'playing-without-recordings') return words.recordingsMissing;
  return undefined;
};

/** How hard a tapped drum sounds, as in the web studio. */
const AUDITION_VELOCITY = { 1: 0.75, 2: 1 } as const satisfies Record<Exclude<DrumStep, 0>, number>;
/** How the channel panel's Hear plays a drum and a note, as in the web studio. */
const HEAR_DRUM_VELOCITY = 0.8;
const HEAR_NOTE_VELOCITY = 0.75;
/** The note Hear plays: C2 for a bass, middle C for anything else. */
/** The channel a sound plays on before it is picked: it is in no song. */
const PREVIEW_CHANNEL = requireChannelId('preview');

/** The step sounding now, for the rack to light up. */
export type PlayingStep = PatternStep;

type StudioPlaybackSpec = {
  readonly song: Song;
  readonly editedPatternIndex: number;
  /** Told when the song moves on to another pattern, so the screen can follow it. */
  readonly onPatternPlaying: (name: PatternName) => void;
  /** Loop the pattern on screen, or play the arrangement. */
  readonly mode: PlayMode;
};

export type StudioPlayback = {
  readonly mode: PlayMode;
  readonly isPlaying: boolean;
  /** The step sounding now, or the step stepped to while the song is stopped. */
  readonly playhead: PlayingStep | undefined;
  readonly notice: string | undefined;
  readonly togglePlay: () => void;
  /** Plays the song from the start, as Play does. */
  readonly play: () => void;
  readonly stop: () => void;
  /** Plays a drum once, as a tapped step does; a rest makes no sound. */
  readonly audition: (channel: DrumChannel, value: DrumStep) => void;
  /** Plays a note once, as a tapped key or note of the piano roll does. */
  readonly auditionNote: (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;
  /** Plays a channel's sound once, as the channel panel's Hear does: a drum hit, or one note. */
  /** A drum's hit, or a short climb up the song's key on an instrument. */
  readonly hear: (channel: Channel) => void;
  /** How a sound sounds, before it is any channel's. */
  readonly hearSound: (sound: SoundId) => void;
  /** How a sound of your own sounds, before it is any channel's. */
  readonly hearYourSound: (sound: YourSound) => void;
  readonly isMetronomeOn: boolean;
  readonly toggleMetronome: () => void;
  /**
   * Stops the song and moves one step forward or back in the pattern on screen, playing that step
   * on its own and showing it, as the web studio's step by step does.
   */
  readonly stepBy: (move: StepMove) => void;
  /** Where a note played now is recorded, while the song plays. */
  readonly recordingStep: () => PatternStep | undefined;
  /** How loud a channel plays now, from 0, for the mixer's meters. */
  readonly levelOf: (channelId: ChannelId) => number;
  /** How loud the whole song plays now, from 0, for the master's meter. */
  readonly masterLevel: () => number;
};

/**
 * Plays the song in the studio: in song mode the arrangement, the screen following the pattern
 * playing; in pattern mode the pattern on screen, over and over. Edits made while it plays are
 * heard from the next step; a change of mode while it plays starts it again, as in the web studio.
 */
export const useStudioPlayback = ({
  song,
  editedPatternIndex,
  onPatternPlaying,
  mode,
}: StudioPlaybackSpec): StudioPlayback => {
  const { getPlayer, listenForErrors } = usePlayer();
  const { notice, tell, clear } = useNotice();
  const words = useMessages(STUDIO_MESSAGES);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMetronomeOn, setIsMetronomeOn] = useState(false);
  /** The step stepped to last, shown while the song is stopped. */
  const [stepped, setStepped] = useState<PlayingStep | undefined>(undefined);
  const playingStep = usePlayhead({ isPlaying, onPatternPlaying });
  const settings = useMemo<PlaybackSettings>(
    () => ({ song, mode, editedPatternIndex, isMetronomeOn }),
    [song, mode, editedPatternIndex, isMetronomeOn],
  );
  // A step stepped to counts only while its pattern is on screen and still that long.
  const steppedHere = stepInPattern(stepped, editedPattern(song, editedPatternIndex));
  const shownStep = isPlaying ? playingStep : steppedHere;
  /** The settings as last drawn, for a play that starts from a tap. */
  const latestSettings = useRef(settings);
  /** The step shown as last drawn, for step by step to move on from. */
  const latestShownStep = useRef(shownStep);
  const isPlayingNow = useRef(isPlaying);
  useLayoutEffect(() => {
    latestShownStep.current = shownStep;
    isPlayingNow.current = isPlaying;
  }, [shownStep, isPlaying]);
  /** Counts plays and stops, so the answer to an earlier play cannot override a later choice. */
  const requestCount = useRef(0);
  /** Whether this studio has played, so leaving it does not start an audio context to stop. */
  const hasPlayed = useRef(false);
  /** Whether the song playing, or about to, is this studio's, so errors in it are its to report. */
  const isOwnSongPlaying = useRef(false);

  const fail = useCallback(() => {
    requestCount.current++;
    isOwnSongPlaying.current = false;
    setIsPlaying(false);
    tell(words.playbackFailed);
  }, [tell, words]);

  // The player is shared, so an error in a song another screen plays is not the studio's to report.
  useEffect(
    () =>
      listenForErrors(() => {
        if (isOwnSongPlaying.current) fail();
      }),
    [listenForErrors, fail],
  );

  const stop = useCallback(() => {
    requestCount.current++;
    isOwnSongPlaying.current = false;
    if (hasPlayed.current) getPlayer().stop();
    setIsPlaying(false);
  }, [getPlayer]);

  // Leaving the studio stops its song.
  useEffect(() => stop, [stop]);

  /** The mode playing, so a change of mode can start the song again. */
  const playingMode = useRef(mode);

  /**
   * Starts the song from the top with these settings. Only the answer to the latest start or stop
   * counts, so a play that fails after a stop says nothing.
   */
  const start = useCallback(
    (startSettings: PlaybackSettings) => {
      const thisRequest = ++requestCount.current;
      hasPlayed.current = true;
      isOwnSongPlaying.current = true;
      playingMode.current = startSettings.mode;
      clear();
      const isLatest = () => requestCount.current === thisRequest;

      // Starting inside a promise turns an error in making the player into a failed play.
      Promise.resolve()
        .then(() => getPlayer().play(startSettings))
        .then(
          (outcome) => {
            const message = outcomeNotice(outcome, words);
            if (isLatest() && message !== undefined) tell(message);
          },
          () => {
            if (isLatest()) fail();
          },
        );
    },
    [getPlayer, clear, tell, fail, words],
  );

  // Before the next tap, as the song editor's refs, so a tap never reads the settings of before.
  useLayoutEffect(() => {
    latestSettings.current = settings;
  }, [settings]);

  useEffect(() => {
    if (!isPlaying) return;
    if (settings.mode === playingMode.current) getPlayer().update(settings);
    else start(settings);
  }, [settings, isPlaying, getPlayer, start]);

  const play = useCallback(() => {
    setIsPlaying(true);
    setStepped(undefined);
    start(latestSettings.current);
  }, [start]);

  const toggleMetronome = useCallback(() => setIsMetronomeOn((isOn) => !isOn), []);

  const stepBy = useCallback(
    (move: StepMove) => {
      if (isPlayingNow.current) stop();
      const latest = latestSettings.current;
      const pattern = editedPattern(latest.song, latest.editedPatternIndex);
      // Stepping on from the song playing carries on from the step it was on.
      const from = stepInPattern(latestShownStep.current, pattern)?.step;
      const steps = stepCount(pattern.bars);
      const step = steppedTo(from, move, steps);
      setStepped({ patternName: pattern.name, step });
      AccessibilityInfo.announceForAccessibility(words.step(step + 1, steps));
      hasPlayed.current = true;
      const single = { song: latest.song, pattern, step, isMetronomeOn: latest.isMetronomeOn };
      playQuietly(() => getPlayer().playStep(single), 'A step could not be played.');
    },
    [stop, getPlayer, words],
  );

  const recordingStep = useCallback(
    () => (isOwnSongPlaying.current ? getPlayer().recordingStep() : undefined),
    [getPlayer],
  );

  const togglePlay = useCallback(() => (isPlaying ? stop() : play()), [isPlaying, play, stop]);

  const playDrum = useCallback(
    (channel: DrumChannel, velocity: number) => {
      const song = withChannel(latestSettings.current.song, channel);
      playQuietly(
        () => getPlayer().audition({ song, channel, velocity }),
        'A tapped drum could not be played.',
      );
    },
    [getPlayer],
  );

  const audition = useCallback(
    (channel: DrumChannel, value: DrumStep) => {
      if (value !== 0) playDrum(channel, AUDITION_VELOCITY[value]);
    },
    [playDrum],
  );

  const auditionNote = useCallback(
    (channel: InstrumentChannel, midi: MidiNote, velocity: number) => {
      const song = withChannel(latestSettings.current.song, channel);
      playQuietly(
        () => getPlayer().auditionNote({ song, channel, midi, velocity }),
        'A tapped note could not be played.',
      );
    },
    [getPlayer],
  );

  const hear = useCallback(
    (channel: Channel) => {
      if (channel.kind === 'drum') return playDrum(channel, HEAR_DRUM_VELOCITY);
      const song = withChannel(latestSettings.current.song, channel);
      for (const { midi, delaySeconds } of previewPhrase(channel.sound, song.key)) {
        playQuietly(
          () =>
            getPlayer().auditionNote({
              song,
              channel,
              midi,
              velocity: HEAR_NOTE_VELOCITY,
              delaySeconds,
            }),
          'A sound could not be played.',
        );
      }
    },
    [getPlayer, playDrum],
  );

  const hearSound = useCallback(
    (sound: SoundId) => hear(createChannel(PREVIEW_CHANNEL, sound)),
    [hear],
  );

  const hearYourSound = useCallback(
    (sound: YourSound) => {
      const channel = createChannel(PREVIEW_CHANNEL, standInFor(sound));
      hear(
        channel.kind === 'instrument' && sound.form === 'instrument'
          ? { ...channel, recording: sound.name, releaseSeconds: sound.releaseSeconds }
          : { ...channel, recording: sound.name },
      );
    },
    [hear],
  );

  // Before the studio plays there is nothing to hear, and no audio context to start for it.
  const levelOf = useCallback(
    (channelId: ChannelId) => (hasPlayed.current ? getPlayer().levelOf(channelId) : 0),
    [getPlayer],
  );
  const masterLevel = useCallback(
    () => (hasPlayed.current ? getPlayer().masterLevel() : 0),
    [getPlayer],
  );

  return {
    mode,
    isPlaying,
    playhead: shownStep,
    isMetronomeOn,
    toggleMetronome,
    stepBy,
    recordingStep,
    notice,
    togglePlay,
    play,
    stop,
    audition,
    auditionNote,
    hear,
    hearSound,
    hearYourSound,
    levelOf,
    masterLevel,
  };
};

type PlayheadSpec = {
  readonly isPlaying: boolean;
  readonly onPatternPlaying: (name: PatternName) => void;
};

/** Follows the step sounding now, once a frame while the song plays. */
const usePlayhead = ({ isPlaying, onPatternPlaying }: PlayheadSpec): PlayingStep | undefined => {
  const { getPlayer } = usePlayer();
  const [playhead, setPlayhead] = useState<PlayingStep | undefined>(undefined);
  const shown = useRef<PlayingStep | undefined>(undefined);

  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    const follow = () => {
      const sounding = getPlayer().currentStep();
      const last = shown.current;
      if (
        sounding !== undefined &&
        (last?.patternName !== sounding.patternName || last.step !== sounding.step)
      ) {
        if (last?.patternName !== sounding.patternName) onPatternPlaying(sounding.patternName);
        shown.current = { patternName: sounding.patternName, step: sounding.step };
        setPlayhead(shown.current);
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(frame);
      shown.current = undefined;
      setPlayhead(undefined);
    };
  }, [isPlaying, getPlayer, onPatternPlaying]);

  return playhead;
};

/**
 * Plays a sound that is not worth stopping the studio over, as a tapped drum, though a developer
 * should hear of it failing. Starting it inside a promise turns an error in making the player into
 * a failure reported here, not a crash.
 */
const playQuietly = (play: () => Promise<void>, failure: string): void => {
  Promise.resolve()
    .then(play)
    .catch((error: unknown) => reportProblem(failure, error));
};

/**
 * The song with a channel it does not have yet, as one just added is until the studio draws again,
 * so the mixing desk sets the channel up from its own settings.
 */
const withChannel = (song: Song, channel: Channel): Song =>
  song.channels.some((existing) => existing.id === channel.id)
    ? song
    : { ...song, channels: [...song.channels, channel] };

/** A step of a pattern, if it is in the pattern given, which may since have been made shorter. */
const stepInPattern = (at: PatternStep | undefined, pattern: Pattern): PatternStep | undefined =>
  at !== undefined && at.patternName === pattern.name && at.step < stepCount(pattern.bars)
    ? at
    : undefined;
