import { memo, useEffect, type FC } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

import { Scanlines } from './Scanlines';

/** theme.css's atmosphere: lines at 0.2, and a rim that darkens to 0.5 from 58% out. */
const SCANLINE_DARKNESS = 0.2;
const RIM_START = 0.58;
const RIM_DARKNESS = 0.5;
/** An ellipse that reaches the corners, as CSS's ellipse at center does. */
const RIM_RADIUS = '71%';

/**
 * The web's flicker: every 7 s the glass dims to 0.9 at 41% for a moment, and to 0.95 at 77%.
 * Each dip lasts 1% of the cycle and snaps, as steps(1) does.
 */
const FLICKER_CYCLE_MS = 7000;
const DIP_MS = FLICKER_CYCLE_MS * 0.01;
const FIRST_DIP_AT_MS = FLICKER_CYCLE_MS * 0.41;
const SECOND_DIP_AT_MS = FLICKER_CYCLE_MS * 0.77;
const FIRST_DIP = 0.9;
const SECOND_DIP = 0.95;

/**
 * An old monitor's glass over the whole app, in the themes that are one: scanlines, a dark rim
 * and a faint flicker. It takes no touches and is hidden from screen readers.
 */
export const CrtGlass: FC = () => {
  const { tokens } = useTheme();
  if (!tokens.isCrt) return null;
  return <Glass />;
};

const Glass: FC = memo(() => {
  const brightness = useFlicker();
  const flickering = useAnimatedStyle(() => ({ opacity: brightness.value }));
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="crt-glass"
      style={[StyleSheet.absoluteFill, flickering]}
    >
      <Scanlines darkness={SCANLINE_DARKNESS} />
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="crt-rim" cx="50%" cy="50%" r={RIM_RADIUS}>
            <Stop offset={RIM_START} stopColor="#000000" stopOpacity={0} />
            <Stop offset={1} stopColor="#000000" stopOpacity={RIM_DARKNESS} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#crt-rim)" />
      </Svg>
    </Animated.View>
  );
});
Glass.displayName = 'Glass';

/** The glass's brightness, dipping as the web's does; still when the system reduces motion. */
const useFlicker = () => {
  const brightness = useSharedValue(1);
  useEffect(() => {
    const snapTo = (value: number) => withTiming(value, { duration: 0 });
    brightness.value = withRepeat(
      withSequence(
        withDelay(FIRST_DIP_AT_MS, snapTo(FIRST_DIP)),
        withDelay(DIP_MS, snapTo(1)),
        withDelay(SECOND_DIP_AT_MS - FIRST_DIP_AT_MS - DIP_MS, snapTo(SECOND_DIP)),
        withDelay(DIP_MS, snapTo(1)),
        withDelay(FLICKER_CYCLE_MS - SECOND_DIP_AT_MS - DIP_MS, snapTo(1)),
      ),
      -1,
      false,
      undefined,
      ReduceMotion.System,
    );
    return () => cancelAnimation(brightness);
  }, [brightness]);
  return brightness;
};
