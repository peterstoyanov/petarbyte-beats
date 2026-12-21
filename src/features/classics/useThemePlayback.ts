import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import type { ClassicTheme } from '@/domain/classics/classics';
import { soundingIndexAt, THEME_CHANNEL, themeSong } from '@/domain/classics/themeSong';
import type { MidiNote } from '@/domain/music/notes';
import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_VELOCITY } from '@/domain/song/defaults';
import type { InstrumentId } from '@/domain/sounds/catalog';
import { reportProblem } from '@/platform/reportProblem';

export type ThemePlayback = {
  readonly isPlaying: boolean;
  /** The sounding note playing now, by its place in the theme; undefined in a rest or stopped. */
  readonly soundingIndex: number | undefined;
  /** Plays the theme from the top, once. */
  readonly play: () => void;
  readonly stop: () => void;
  /**
   * Plays one note on the theme's instrument, as a key of the piano is pressed, or on another
   * one, to try it before it is picked.
   */
  readonly hear: (midi: MidiNote, tried?: InstrumentId) => void;
};

type ThemePlaybackSpec = {
  readonly theme: ClassicTheme;
  /** What it plays on, when the person picked another than the theme's own. */
  readonly instrument?: InstrumentId;
  /** Called when the theme has played to its last note, not when it is stopped early. */
  readonly onFinish?: () => void;
};

/**
 * Plays a theme once through the studio's player, following the note that sounds so the staff can
 * light it up. The song the theme becomes ends in a silent bar, so the player is stopped there,
 * before it would start again from the top.
 */
export const useThemePlayback = ({
  theme,
  instrument = theme.instrument,
  onFinish,
}: ThemePlaybackSpec): ThemePlayback => {
  const { getPlayer, listenForErrors } = usePlayer();
  const played = useMemo(() => themeSong(theme, instrument), [theme, instrument]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundingIndex, setSoundingIndex] = useState<number | undefined>(undefined);
  const finish = useEffectEvent(() => onFinish?.());

  const stop = useCallback(() => {
    getPlayer().stop();
    setIsPlaying(false);
    setSoundingIndex(undefined);
  }, [getPlayer]);

  useEffect(
    () =>
      listenForErrors(() => {
        setIsPlaying(false);
        setSoundingIndex(undefined);
      }),
    [listenForErrors],
  );

  // A theme left while it plays stops with it.
  useEffect(() => stop, [stop, played]);

  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    let hasStarted = false;
    const follow = () => {
      const sounding = getPlayer().currentStep();
      if (sounding !== undefined) {
        const step = (played.patternStarts[sounding.slot] ?? 0) + sounding.step;
        // The first step heard can be the last of the song before, until the new one is scheduled.
        if (step < played.endStep) hasStarted = true;
        if (hasStarted && step >= played.endStep) {
          stop();
          finish();
          return;
        }
        setSoundingIndex(soundingIndexAt(played, theme, sounding.slot, sounding.step));
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, getPlayer, played, theme, stop]);

  const play = useCallback(() => {
    setIsPlaying(true);
    setSoundingIndex(undefined);
    Promise.resolve()
      .then(() =>
        getPlayer().play({
          song: played.song,
          mode: 'song',
          editedPatternIndex: 0,
          isMetronomeOn: false,
        }),
      )
      .catch((error: unknown) => {
        setIsPlaying(false);
        reportProblem('A theme of Learn the classics could not be played.', error);
      });
  }, [getPlayer, played]);

  const hear = useCallback(
    (midi: MidiNote, tried: InstrumentId = instrument) => {
      const channel = createInstrumentChannel(THEME_CHANNEL, tried);
      Promise.resolve()
        .then(() =>
          getPlayer().auditionNote({
            song: { ...played.song, channels: [channel] },
            channel,
            midi,
            velocity: DEFAULT_VELOCITY,
          }),
        )
        .catch((error: unknown) => {
          reportProblem('A key of Learn the classics could not be played.', error);
        });
    },
    [getPlayer, played, instrument],
  );

  return { isPlaying, soundingIndex, play, stop, hear };
};
