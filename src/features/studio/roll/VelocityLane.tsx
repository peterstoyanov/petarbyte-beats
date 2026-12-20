import { memo, useLayoutEffect, useRef, type FC, type Ref } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import {
  GestureDetector,
  ScrollView,
  usePanGesture,
  useTapGesture,
  useExclusiveGestures,
} from 'react-native-gesture-handler';

import type { Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { KEYS_WIDTH } from './rollLayout';
import { ROLL_MESSAGES } from './rollMessages';
import {
  laneTouchAt,
  VELOCITY_LANE_HEIGHT,
  VELOCITY_LANE_TOP,
  VELOCITY_STALK_HEIGHT,
} from './velocityLaneLayout';

const STALK_WIDTH = 4;
const DOT_SIZE = 8;
const STALK_OPACITY = 0.85;
/**
 * A drag that starts up or down sets velocities, and may then sweep sideways across steps, as in
 * the web studio; one that starts sideways scrolls the lane instead.
 */
const VERTICAL_START = 6;

type VelocityLaneProps = {
  readonly notes: readonly Note[];
  readonly steps: Steps;
  readonly stepWidth: number;
  readonly color: string;
  readonly scrollRef: Ref<ScrollViewInstance>;
  readonly onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  readonly onScrollBeginDrag: () => void;
  /**
   * Sets the velocity of the notes starting on a step, as a stalk is dragged or tapped. Edits with
   * the same gesture number come from one tap or one drag, and undo as one.
   */
  readonly onVelocity: (step: Steps, velocity: number, gesture: number) => void;
};

/**
 * The velocity lane under the roll, as in the web studio: a stalk for each note, as tall as it is
 * loud. Tap or drag up and down to make the notes starting on a step louder or softer.
 */
export const VelocityLane: FC<VelocityLaneProps> = memo(
  ({ notes, steps, stepWidth, color, scrollRef, onScroll, onScrollBeginDrag, onVelocity }) => {
    const styles = useStyles();
    const words = useMessages(ROLL_MESSAGES);
    const latest = useRef({ steps, stepWidth, onVelocity });
    useLayoutEffect(() => {
      latest.current = { steps, stepWidth, onVelocity };
    }, [steps, stepWidth, onVelocity]);
    /** The last step and velocity set, so a finger held still does not set them again. */
    const lastSet = useRef('');
    /** Counts taps and drags, so each undoes on its own. */
    const gestureCount = useRef(0);
    const begin = () => {
      gestureCount.current++;
      lastSet.current = '';
    };

    const set = (x: number, y: number) => {
      const now = latest.current;
      const { step, velocity } = laneTouchAt({ x, y, ...now });
      const key = `${step}:${velocity}`;
      if (key === lastSet.current) return;
      lastSet.current = key;
      now.onVelocity(step, velocity, gestureCount.current);
    };

    const tap = useTapGesture({
      runOnJS: true,
      testID: 'velocity-tap',
      onActivate: ({ x, y }) => {
        begin();
        set(x, y);
      },
    });
    const drag = usePanGesture({
      runOnJS: true,
      testID: 'velocity-drag',
      activeOffsetY: [-VERTICAL_START, VERTICAL_START],
      onActivate: ({ x, y }) => {
        begin();
        set(x, y);
      },
      onUpdate: ({ x, y }) => set(x, y),
    });
    const gesture = useExclusiveGestures(drag, tap);

    return (
      <View style={styles.lane}>
        <View style={styles.label}>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.labelText}>
            {words.velocity}
          </Text>
        </View>
        <ScrollView
          horizontal
          ref={scrollRef}
          testID="velocity-steps"
          onScroll={onScroll}
          onScrollBeginDrag={onScrollBeginDrag}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
        >
          <GestureDetector gesture={gesture}>
            <View
              testID="velocity-lane"
              // Screen readers change a note's velocity with its actions in the roll instead.
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ width: steps * stepWidth, height: VELOCITY_LANE_HEIGHT }}
            >
              {notes.map((note, index) => {
                const height = note.velocity * VELOCITY_STALK_HEIGHT;
                const left = note.step * stepWidth + stepWidth / 2;
                return (
                  <View
                    key={`${note.step}-${note.midi}-${index}`}
                    testID="velocity-stalk"
                    pointerEvents="none"
                  >
                    <View
                      style={[
                        styles.stalk,
                        { left: left - STALK_WIDTH / 2, height, backgroundColor: color },
                      ]}
                    />
                    <View
                      style={[
                        styles.dot,
                        {
                          left: left - DOT_SIZE / 2,
                          top: VELOCITY_LANE_HEIGHT - VELOCITY_LANE_TOP - height - DOT_SIZE / 2,
                          backgroundColor: color,
                        },
                      ]}
                    />
                  </View>
                );
              })}
            </View>
          </GestureDetector>
        </ScrollView>
      </View>
    );
  },
);
VelocityLane.displayName = 'VelocityLane';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    lane: {
      flexDirection: 'row',
      height: VELOCITY_LANE_HEIGHT,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      backgroundColor: colors.cell,
    },
    label: {
      width: KEYS_WIDTH,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    labelText: {
      ...typography.caption,
      color: colors.secondaryLabel,
    },
    stalk: {
      position: 'absolute',
      bottom: VELOCITY_LANE_TOP,
      width: STALK_WIDTH,
      opacity: STALK_OPACITY,
    },
    dot: {
      position: 'absolute',
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      opacity: STALK_OPACITY,
    },
  }),
);
