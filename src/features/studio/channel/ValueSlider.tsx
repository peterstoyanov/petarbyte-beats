import { memo, useLayoutEffect, useMemo, useRef, type FC } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type ColorValue,
  type LayoutChangeEvent,
} from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';

import { useMessages } from '@/features/language/LanguageProvider';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { fractionOf, nudged, valueAlong, type SliderControl } from './channelControls';
import { CHANNEL_MESSAGES } from './channelMessages';

const TRACK_HEIGHT = 4;
const THUMB_SIZE = 20;
/** How far a finger moves sideways before a drag starts, so the panel still scrolls up and down. */
const DRAG_START = 6;
/**
 * Numbers every tap and drag of any slider, for as long as the app runs, so a gesture made after
 * the panel is opened again never undoes together with one made before.
 */
let gestureCount = 0;

type ValueSliderProps = {
  readonly control: SliderControl;
  /**
   * What screen readers call it, when its label alone does not say whose it is, as in the mixer:
   * "kick Volume". It names its test ids too.
   */
  readonly spokenLabel?: string;
  readonly value: number;
  readonly color: ColorValue;
  /** Values set by one tap or drag carry the same gesture number, so they undo as one. */
  readonly onChange: (value: number, gesture: number) => void;
};

/**
 * A setting of a channel or of the master, as a web studio knob: tap or drag along it to set it, double tap to put
 * it back. Screen readers swipe it up or down, or reset it with an action.
 */
export const ValueSlider: FC<ValueSliderProps> = memo(
  ({ control, spokenLabel, value, color, onChange }) => {
    const styles = useStyles();
    const words = useMessages(CHANNEL_MESSAGES);
    const label = words.controls[control.label];
    const name = spokenLabel ?? label;
    const actions = useMemo(
      () => [{ name: 'increment' }, { name: 'decrement' }, { name: 'reset', label: words.reset }],
      [words.reset],
    );
    const latest = useRef({ control, value, onChange });
    useLayoutEffect(() => {
      latest.current = { control, value, onChange };
    }, [control, value, onChange]);
    const width = useRef(0);
    /** The number of this slider's gesture going on, so each tap or drag undoes on its own. */
    const gesture = useRef(0);

    // The song ignores a value it already has, so this does not compare with the value drawn, which
    // can be a frame behind.
    const set = (next: number) => {
      const now = latest.current;
      now.onChange(next, gesture.current);
    };
    const setAt = (x: number) => {
      if (width.current > 0) set(valueAlong(x / width.current, latest.current.control));
    };
    const begin = () => {
      gestureCount++;
      gesture.current = gestureCount;
    };

    const tap = useTapGesture({
      runOnJS: true,
      testID: `${name}-tap`,
      onActivate: ({ x }) => {
        begin();
        setAt(x);
      },
    });
    const doubleTap = useTapGesture({
      runOnJS: true,
      numberOfTaps: 2,
      testID: `${name}-reset`,
      onActivate: () => {
        begin();
        set(latest.current.control.defaultValue);
      },
    });
    const drag = usePanGesture({
      runOnJS: true,
      testID: `${name}-drag`,
      activeOffsetX: [-DRAG_START, DRAG_START],
      failOffsetY: [-DRAG_START, DRAG_START],
      onActivate: ({ x }) => {
        begin();
        setAt(x);
      },
      onUpdate: ({ x }) => setAt(x),
    });
    const gestures = useExclusiveGestures(drag, doubleTap, tap);

    const onAccessibilityAction = (event: AccessibilityActionEvent) => {
      begin();
      const now = latest.current;
      switch (event.nativeEvent.actionName) {
        case 'increment':
          return set(nudged(now.value, 1, now.control));
        case 'decrement':
          return set(nudged(now.value, -1, now.control));
        case 'reset':
          return set(now.control.defaultValue);
      }
    };

    const fraction = Math.min(1, Math.max(0, fractionOf(value, control)));
    const shown = control.format(value, words);

    return (
      <View style={styles.slider}>
        {/* The adjustable view below says the label and value to screen readers. */}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.heading}
        >
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.label}>
            {label}
          </Text>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.value}>
            {shown}
          </Text>
        </View>
        <GestureDetector gesture={gestures}>
          <View
            testID={`${name}-slider`}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={name}
            accessibilityValue={{ text: shown }}
            accessibilityActions={actions}
            onAccessibilityAction={onAccessibilityAction}
            onLayout={(event: LayoutChangeEvent) => {
              width.current = event.nativeEvent.layout.width;
            }}
            style={styles.touchArea}
          >
            <View style={styles.track}>
              <View
                style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: color }]}
              />
            </View>
            <View style={[styles.thumb, { left: `${fraction * 100}%`, borderColor: color }]} />
          </View>
        </GestureDetector>
      </View>
    );
  },
);
ValueSlider.displayName = 'ValueSlider';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    slider: {
      gap: spacing.xs,
    },
    heading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
    value: {
      ...typography.subhead,
      color: colors.secondaryLabel,
      fontVariant: ['tabular-nums'],
    },
    touchArea: {
      height: MIN_TOUCH_TARGET,
      justifyContent: 'center',
    },
    track: {
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: colors.track,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
    },
    thumb: {
      position: 'absolute',
      width: THUMB_SIZE,
      height: THUMB_SIZE,
      marginLeft: -THUMB_SIZE / 2,
      borderRadius: THUMB_SIZE / 2,
      borderWidth: 2,
      backgroundColor: colors.row,
    },
  }),
);
