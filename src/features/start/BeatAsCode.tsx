import { memo, useEffect, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { formatDrumSteps } from '@/domain/song/drumSteps';
import { STEPS_PER_BEAT } from '@/domain/song/limits';
import { stepSeconds } from '@/domain/song/timing';
import type { DrumStep } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { CODE_COLORS } from '@/theme/codeColors';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import type { OvertureBeat } from './overtureBeat';
import { START_MESSAGES } from './startMessages';

/** How far apart the steps are written in, left to right, as if typed. */
const WRITE_STAGGER_MS = 28;
const WRITE_MS = 180;
/** The step lit while nothing plays: none. */
const NO_STEP = -1;
const MS_PER_SECOND = 1000;
const CELL_HEIGHT = 28;
const STEP_FONT_SIZE = 15;

type BeatAsCodeProps = {
  readonly beat: OvertureBeat;
  /** When its first step is written in, after the screen opens. */
  readonly startsAtMs: number;
};

/**
 * A beat as the code writes it: each drum a line of steps, x a hit, X a loud one and . a rest.
 * The steps are typed in, then the beat plays without a sound, lighting each step in turn as the
 * code does in the studio. When the system reduces motion it is drawn still.
 */
export const BeatAsCode: FC<BeatAsCodeProps> = memo(({ beat, startsAtMs }) => {
  const styles = useStyles();
  const words = useMessages(START_MESSAGES);
  const stepCount = Math.max(0, ...beat.lanes.map((lane) => lane.steps.length));
  const playingStep = usePlayhead({
    bpm: beat.bpm,
    stepCount,
    delayMs: startsAtMs + stepCount * WRITE_STAGGER_MS + WRITE_MS,
  });
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={words.beatSpoken(beat.lanes.map((lane) => lane.name).join(', '))}
      style={styles.panel}
    >
      <View style={styles.names}>
        {beat.lanes.map((lane) => (
          <Text key={lane.name} style={styles.name}>
            {lane.name}
          </Text>
        ))}
      </View>
      <View style={styles.lanes}>
        {beat.lanes.map((lane) => (
          <View key={lane.name} style={styles.lane}>
            <Text style={styles.quote}>&quot;</Text>
            {lane.steps.map((value, step) => (
              <StepCell
                key={step}
                step={step}
                value={value}
                playingStep={playingStep}
                writtenAtMs={startsAtMs + step * WRITE_STAGGER_MS}
              />
            ))}
            <Text style={styles.quote}>&quot;</Text>
          </View>
        ))}
      </View>
    </View>
  );
});
BeatAsCode.displayName = 'BeatAsCode';

type StepCellProps = {
  readonly step: number;
  readonly value: DrumStep;
  /** The step playing, or none. */
  readonly playingStep: SharedValue<number>;
  readonly writtenAtMs: number;
};

/** One step: its symbol in the code, lit while it plays, on a hit as on a rest. */
const StepCell: FC<StepCellProps> = memo(({ step, value, playingStep, writtenAtMs }) => {
  const styles = useStyles();
  const symbol = formatDrumSteps([value]);
  const isHit = value > 0;
  const lit = useAnimatedStyle(() => ({ opacity: playingStep.value === step ? 1 : 0 }));
  return (
    <Animated.View
      entering={FadeIn.delay(writtenAtMs).duration(WRITE_MS).reduceMotion(ReduceMotion.System)}
      style={[styles.cell, step % STEPS_PER_BEAT === 0 && step > 0 && styles.beatStart]}
    >
      <Text style={[styles.symbol, styles[SYMBOL_STYLES[value]]]}>{symbol}</Text>
      <Animated.View style={[styles.lit, isHit ? styles.litHit : styles.litRest, lit]}>
        <Text style={[styles.symbol, isHit ? styles.onLitHit : styles.onLitRest]}>{symbol}</Text>
      </Animated.View>
    </Animated.View>
  );
});
StepCell.displayName = 'StepCell';

/** A rest is dim, a hit is in the accent and a loud hit is brighter still. */
const SYMBOL_STYLES = {
  0: 'rest',
  1: 'hit',
  2: 'loudHit',
} as const satisfies Record<DrumStep, keyof ReturnType<typeof useStyles>>;

type Playhead = {
  readonly bpm: number;
  readonly stepCount: number;
  readonly delayMs: number;
};

/**
 * The step playing: none until the delay is over, then each step in turn at the beat's tempo,
 * for good. When the system reduces motion the beat runs at once to its end, and nothing is lit.
 */
const usePlayhead = ({ bpm, stepCount, delayMs }: Playhead): SharedValue<number> => {
  /** Through the bar, from 0 to 1; below 0 before it starts. */
  const progress = useSharedValue(NO_STEP);
  useEffect(() => {
    const barMs = stepCount * stepSeconds(bpm) * MS_PER_SECOND;
    progress.value = withDelay(
      delayMs,
      withSequence(
        withTiming(0, { duration: 0 }),
        withRepeat(
          withTiming(1, { duration: barMs, easing: Easing.linear }),
          -1,
          false,
          undefined,
          ReduceMotion.System,
        ),
      ),
      ReduceMotion.System,
    );
    return () => cancelAnimation(progress);
  }, [progress, bpm, stepCount, delayMs]);
  return useDerivedValue(() =>
    progress.value >= 0 && progress.value < 1 ? Math.floor(progress.value * stepCount) : NO_STEP,
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, codeFont }: Theme) =>
  StyleSheet.create({
    panel: {
      flexDirection: 'row',
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
      backgroundColor: colors.codeBackground,
    },
    names: {
      justifyContent: 'space-between',
    },
    name: {
      ...typography.footnote,
      fontFamily: codeFont,
      lineHeight: CELL_HEIGHT,
      color: colors.secondaryLabel,
    },
    lanes: {
      flex: 1,
      gap: spacing.xs,
    },
    lane: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    quote: {
      fontFamily: codeFont,
      fontSize: STEP_FONT_SIZE,
      color: colors.tertiaryLabel,
    },
    cell: {
      flex: 1,
      height: CELL_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 3,
      overflow: 'hidden',
    },
    beatStart: {
      marginLeft: spacing.xs,
    },
    symbol: {
      fontFamily: codeFont,
      fontSize: STEP_FONT_SIZE,
    },
    rest: {
      color: colors.tertiaryLabel,
    },
    hit: {
      color: colors.accent,
    },
    loudHit: {
      color: colors.loudStep,
    },
    lit: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    litHit: {
      backgroundColor: CODE_COLORS.stepOn,
    },
    litRest: {
      backgroundColor: CODE_COLORS.stepAt,
    },
    onLitHit: {
      color: CODE_COLORS.onStepOn,
    },
    onLitRest: {
      color: colors.label,
    },
  }),
);
