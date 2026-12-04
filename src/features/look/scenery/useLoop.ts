import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

type Loop = {
  readonly durationMs: number;
  /** Back and forth, as CSS's alternate, rather than starting over. */
  readonly isAlternate: boolean;
  readonly easing: 'linear' | 'inOut';
};

/**
 * A value that runs from 0 to 1 for good, as a CSS animation with infinite iterations does.
 * When the system reduces motion it runs once and stays, so a scene holds still.
 */
export const useLoop = ({ durationMs, isAlternate, easing }: Loop): SharedValue<number> => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: durationMs,
        easing: easing === 'linear' ? Easing.linear : Easing.inOut(Easing.ease),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      isAlternate,
      undefined,
      ReduceMotion.System,
    );
    return () => cancelAnimation(progress);
  }, [progress, durationMs, isAlternate, easing]);
  return progress;
};
