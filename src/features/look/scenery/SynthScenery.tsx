import { memo, type FC } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Mask,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import type { SceneProps } from './types';
import { useLoop } from './useLoop';

/** theme.css's synthwave sun: below the middle, cut by bands, glowing pink. */
const HORIZON = 0.6;
const SUN_SHARE_OF_SHORT_SIDE = 0.46;
const SUN_MAX = 420;
const SUN_RISE = 0.62;
const SUN_COLORS = ['#ffd319', '#ff8b39', '#ff2bd6'] as const;
/** The bands the web cuts out of the sun, as shares of its height. */
const SUN_GAPS = [
  [0.52, 0.56],
  [0.64, 0.69],
  [0.77, 0.83],
] as const;
const SUN_GLOW = '#ff2bd6';
const SUN_GLOW_OPACITY = 0.55;
const SUN_GLOW_REACH = 80;

/** The grid running to the horizon: pink lines every 70, tilted back, rolling toward you. */
const GRID_SPACING = 70;
const GRID_LINE = 2;
const GRID_COLOR = 'rgba(255, 43, 214, 0.75)';
const GRID_OVERHANG = 0.6;
const GRID_PERSPECTIVE = 260;
const GRID_TILT_DEGREES = 62;
/** How close to the camera the grid's near edge comes, as a share of the camera's distance. */
const GRID_CAMERA_MARGIN = 0.8;
/**
 * How deep the grid runs. Tilted back, its near edge comes toward the viewer; past the camera, at
 * the perspective's distance, a browser clips it but a phone may draw it torn. So the grid stops
 * short of the camera, which on a phone still reaches the bottom of the screen.
 */
const GRID_DEPTH =
  (GRID_PERSPECTIVE * GRID_CAMERA_MARGIN) / Math.sin((GRID_TILT_DEGREES * Math.PI) / 180);
/** One row out of sight above the grid rolls into view, and one more line closes the last. */
const GRID_HIDDEN_ROWS = 2;
const GRID_ROLL_MS = 1400;
/** The grid fades in from the horizon, over its first 22%, into the sky's colour there. */
const GRID_FADE = 0.22;
const HORIZON_COLOR = '#120225';

/** Synthwave's scenery, as the web paints it behind the glass: the sun and the grid. */
export const SynthScenery: FC = memo(() => {
  const { width, height } = useWindowDimensions();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="synth-scenery"
      style={StyleSheet.absoluteFill}
    >
      <Sun width={width} height={height} />
      <Grid width={width} height={height} />
    </View>
  );
});
SynthScenery.displayName = 'SynthScenery';

const Sun: FC<SceneProps> = ({ width, height }) => {
  const size = Math.min(SUN_SHARE_OF_SHORT_SIDE * Math.min(width, height), SUN_MAX);
  const reach = size + SUN_GLOW_REACH * 2;
  const top = height * HORIZON - size * SUN_RISE - SUN_GLOW_REACH;
  const centre = reach / 2;
  return (
    <Svg width={reach} height={reach} style={[styles.sun, { top, left: (width - reach) / 2 }]}>
      <Defs>
        <RadialGradient id="synth-glow" cx="50%" cy="50%" r="50%">
          <Stop offset={size / reach} stopColor={SUN_GLOW} stopOpacity={SUN_GLOW_OPACITY} />
          <Stop offset={1} stopColor={SUN_GLOW} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="synth-sun" x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={SUN_COLORS[0]} />
          <Stop offset={0.4} stopColor={SUN_COLORS[1]} />
          <Stop offset={0.75} stopColor={SUN_COLORS[2]} />
        </LinearGradient>
        <Mask id="synth-bands">
          <Rect width={reach} height={reach} fill="#ffffff" />
          {SUN_GAPS.map(([from, to]) => (
            <Rect
              key={from}
              y={SUN_GLOW_REACH + size * from}
              width={reach}
              height={size * (to - from)}
              fill="#000000"
            />
          ))}
        </Mask>
      </Defs>
      <Circle cx={centre} cy={centre} r={centre} fill="url(#synth-glow)" />
      <G mask="url(#synth-bands)">
        <Circle cx={centre} cy={centre} r={size / 2} fill="url(#synth-sun)" />
      </G>
    </Svg>
  );
};

const Grid: FC<SceneProps> = ({ width, height }) => {
  const roll = useLoop({ durationMs: GRID_ROLL_MS, isAlternate: false, easing: 'linear' });
  const rolling = useAnimatedStyle(() => ({
    transform: [{ translateY: roll.value * GRID_SPACING }],
  }));
  const gridWidth = width * (1 + GRID_OVERHANG * 2);
  const gridHeight = GRID_DEPTH;
  const columns = Math.ceil(gridWidth / GRID_SPACING) + 1;
  const rows = Math.ceil(gridHeight / GRID_SPACING) + GRID_HIDDEN_ROWS;
  return (
    <View
      style={[
        styles.grid,
        {
          top: height * HORIZON,
          left: -width * GRID_OVERHANG,
          width: gridWidth,
          height: gridHeight,
          transform: [{ perspective: GRID_PERSPECTIVE }, { rotateX: `${GRID_TILT_DEGREES}deg` }],
        },
      ]}
    >
      <Animated.View style={[styles.lines, rolling]}>
        <Svg width={gridWidth} height={(rows + 1) * GRID_SPACING}>
          {Array.from({ length: columns }, (_, column) => (
            <Line
              key={`x${column}`}
              x1={column * GRID_SPACING}
              x2={column * GRID_SPACING}
              y1={0}
              y2={(rows + 1) * GRID_SPACING}
              stroke={GRID_COLOR}
              strokeWidth={GRID_LINE}
            />
          ))}
          {Array.from({ length: rows + 1 }, (_, row) => (
            <Line
              key={`y${row}`}
              x1={0}
              x2={gridWidth}
              y1={row * GRID_SPACING}
              y2={row * GRID_SPACING}
              stroke={GRID_COLOR}
              strokeWidth={GRID_LINE}
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg width={gridWidth} height={gridHeight} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="synth-fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={HORIZON_COLOR} stopOpacity={1} />
            <Stop offset={GRID_FADE} stopColor={HORIZON_COLOR} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={gridWidth} height={gridHeight} fill="url(#synth-fade)" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  sun: {
    position: 'absolute',
  },
  grid: {
    position: 'absolute',
    overflow: 'hidden',
    transformOrigin: 'center top',
  },
  lines: {
    position: 'absolute',
    top: -GRID_SPACING,
    left: 0,
  },
});
