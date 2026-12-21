import { memo, useEffect, type FC } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { KeyboardLayout } from '@/domain/play/keyboard';

/** How fast a note's light grows while its key is held, and rises once it is let go, in points a second. */
export const TRAIL_SPEED = 140;
const MS_PER_SECOND = 1000;
/** A note's light is narrower than its key, so neighbours stay apart. */
const WIDTH_SHARE = 0.72;
const BAR_RADIUS = 5;
/** The light fades as it rises, so the oldest notes leave quietly. */
const FADED_OPACITY = 0.15;

/** One note's light: on its key while held, then rising away. */
export type TrailNote = {
  /** The note's voice, which tells two presses of one key apart. */
  readonly id: number;
  readonly midi: number;
  readonly isHeld: boolean;
};

type NoteTrailProps = {
  readonly notes: readonly TrailNote[];
  readonly layout: KeyboardLayout | undefined;
  /** How tall the space above the keys is: a note's light rises through it, then is gone. */
  readonly height: number;
  readonly color: string;
};

/**
 * What is played, drawn as light above the keys: a bar grows up from a key while it is held, as
 * long as the note lasts, and rises away once the key is let go, so a melody leaves its shape
 * behind it for a moment. Not drawn for those who ask for less motion.
 */
export const NoteTrail: FC<NoteTrailProps> = memo(({ notes, layout, height, color }) => {
  const isReduced = useReducedMotion();
  if (isReduced || layout === undefined || height <= 0) return null;
  const placeOf = new Map(layout.keys.map((key) => [key.midi, key]));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
      {notes.map((note) => {
        const key = placeOf.get(note.midi);
        if (key === undefined) return null;
        const width = key.width * WIDTH_SHARE;
        return (
          <TrailBar
            key={note.id}
            left={key.x + (key.width - width) / 2}
            width={width}
            height={height}
            color={color}
            isHeld={note.isHeld}
          />
        );
      })}
    </View>
  );
});
NoteTrail.displayName = 'NoteTrail';

/** How long a note's light takes to rise out of a space this tall, once let go, in ms. */
export const riseMs = (height: number, barHeight: number): number =>
  ((height + barHeight) / TRAIL_SPEED) * MS_PER_SECOND;

type TrailBarProps = {
  readonly left: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly isHeld: boolean;
};

const TrailBar: FC<TrailBarProps> = ({ left, width, height, color, isHeld }) => {
  const grown = useSharedValue(0);
  const risen = useSharedValue(0);

  useEffect(() => {
    grown.value = withTiming(height, { duration: riseMs(height, 0), easing: Easing.linear });
  }, [grown, height]);

  useEffect(() => {
    if (isHeld) return;
    cancelAnimation(grown);
    risen.value = withTiming(height + grown.value, {
      duration: riseMs(height, grown.value),
      easing: Easing.linear,
    });
  }, [isHeld, grown, risen, height]);

  const style = useAnimatedStyle(() => ({
    height: grown.value,
    opacity: 1 - (1 - FADED_OPACITY) * Math.min(1, risen.value / height),
    transform: [{ translateY: -risen.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.bar,
        { left, width, backgroundColor: color, boxShadow: `0 0 12px ${color}` },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  bar: {
    position: 'absolute',
    bottom: 0,
    borderRadius: BAR_RADIUS,
  },
});
