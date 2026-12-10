import { memo, useEffect, type FC } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { HOT_METER_COLOR } from '@/theme/soundColors';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { isHotAt, meterReading, SILENT_READING, type MeterReading } from './meterReading';

const METER_HEIGHT = 4;

type LevelMeterProps = {
  /** The loudest sample just played, from 0. */
  readonly readLevel: () => number;
  /** Whether the song plays, so the meter has something to read. */
  readonly isActive: boolean;
  readonly color: string;
};

/**
 * How loud a channel or the master plays, read once a frame while the song plays. Only a change
 * is written, and the UI thread draws it, so React does no work for it. Screen readers skip it.
 */
export const LevelMeter: FC<LevelMeterProps> = memo(({ readLevel, isActive, color }) => {
  const styles = useStyles();
  const fraction = useSharedValue(0);
  const hot = useSharedValue(0);

  useEffect(() => {
    let shown: MeterReading = SILENT_READING;
    let isHot = false;
    let lastTime: number | undefined;
    let frame = 0;
    const show = (reading: MeterReading, now: number) => {
      if (reading.fraction !== shown.fraction) fraction.value = reading.fraction;
      const nowHot = isHotAt(reading, now);
      if (nowHot !== isHot) hot.value = nowHot ? 1 : 0;
      shown = reading;
      isHot = nowHot;
    };
    const read = (now: number) => {
      const elapsedMs = lastTime === undefined ? 0 : now - lastTime;
      lastTime = now;
      show(meterReading({ peak: readLevel(), shown, now, elapsedMs }), now);
      frame = requestAnimationFrame(read);
    };

    fraction.value = 0;
    hot.value = 0;
    if (isActive) frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  }, [isActive, readLevel, fraction, hot]);

  const levelStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: fraction.value }],
    backgroundColor: interpolateColor(hot.value, [0, 1], [color, HOT_METER_COLOR]),
  }));

  return (
    <View
      testID="level-meter"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.track}
    >
      <Animated.View style={[styles.level, levelStyle]} />
    </View>
  );
});
LevelMeter.displayName = 'LevelMeter';

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    track: {
      height: METER_HEIGHT,
      borderRadius: METER_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: colors.track,
    },
    level: {
      height: '100%',
      transformOrigin: 'left',
    },
  }),
);
