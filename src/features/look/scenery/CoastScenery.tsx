import { memo, type FC } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { PALM_ASPECT, PALM_COLOR, PALM_OPACITY, PALM_PATHS, PALM_VIEW_BOX } from './palm';
import { useLoop } from './useLoop';

/** theme.css's neon coast: the sun half set on the sea's horizon, glowing orange. */
const HORIZON = 0.62;
const SUN_SHARE_OF_SHORT_SIDE = 0.4;
const SUN_MAX = 380;
const SUN_RISE = 0.55;
const SUN_COLORS = ['#fff3c4', '#ffd36b', '#ff8a4f', '#ff5ea8'] as const;
const SUN_GLOW = '#ff8c50';
const SUN_GLOW_OPACITY = 0.45;
const SUN_GLOW_REACH = 120;

/** The sun on the water: warm stripes under it, fading out and rippling slowly. */
const SEA_SHARE_OF_SHORT_SIDE = 0.6;
const SEA_MAX = 560;
const SEA_HEIGHT_SHARE = 0.26;
const SEA_STRIPE = 3;
const SEA_PERIOD = 11;
const SEA_COLOR = 'rgba(255, 190, 110, 0.75)';
const SEA_DRIFT = 6;
const SEA_DIM = 0.7;
const SEA_RIPPLE_MS = 3200;

/**
 * A palm on each side: the left one taller, both just off the screen's edges. On a tall, narrow
 * phone the web's heights would make palms wider than half the screen, over the sun, so their
 * width is kept to a share of the screen's.
 */
const LEFT_PALM = { heightShare: 0.78, widthShare: 0.45, overhang: 40 } as const;
const RIGHT_PALM = { heightShare: 0.6, widthShare: 0.35, overhang: 30 } as const;

/** Neon Coast's scenery, as the web paints it: the sun, its light on the sea and two palms. */
export const CoastScenery: FC = memo(() => {
  const { width, height } = useWindowDimensions();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="coast-scenery"
      style={StyleSheet.absoluteFill}
    >
      <Sun width={width} height={height} />
      <SunOnTheSea width={width} height={height} />
      <Palm
        height={palmHeight(LEFT_PALM, width, height)}
        side="left"
        overhang={LEFT_PALM.overhang}
      />
      <Palm
        height={palmHeight(RIGHT_PALM, width, height)}
        side="right"
        overhang={RIGHT_PALM.overhang}
      />
    </View>
  );
});
CoastScenery.displayName = 'CoastScenery';

type PalmSize = {
  readonly heightShare: number;
  readonly widthShare: number;
};

const palmHeight = ({ heightShare, widthShare }: PalmSize, width: number, height: number) => {
  return Math.min(height * heightShare, (width * widthShare) / PALM_ASPECT);
};

type SceneProps = {
  readonly width: number;
  readonly height: number;
};

const Sun: FC<SceneProps> = ({ width, height }) => {
  const size = Math.min(SUN_SHARE_OF_SHORT_SIDE * Math.min(width, height), SUN_MAX);
  const reach = size + SUN_GLOW_REACH * 2;
  const centre = reach / 2;
  const sunTop = height * HORIZON - size * SUN_RISE;
  // Only what is above the horizon shows: the rest of the sun has set into the sea.
  const visible = SUN_GLOW_REACH + size * SUN_RISE;
  return (
    <Svg
      width={reach}
      height={visible}
      style={[styles.sun, { top: sunTop - SUN_GLOW_REACH, left: (width - reach) / 2 }]}
    >
      <Defs>
        <RadialGradient id="coast-glow" cx="50%" cy="50%" r="50%">
          <Stop offset={size / reach} stopColor={SUN_GLOW} stopOpacity={SUN_GLOW_OPACITY} />
          <Stop offset={1} stopColor={SUN_GLOW} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="coast-sun" cx="50%" cy="45%" r="50%">
          <Stop offset={0} stopColor={SUN_COLORS[0]} />
          <Stop offset={0.35} stopColor={SUN_COLORS[1]} />
          <Stop offset={0.7} stopColor={SUN_COLORS[2]} />
          <Stop offset={1} stopColor={SUN_COLORS[3]} />
        </RadialGradient>
      </Defs>
      <Circle cx={centre} cy={centre} r={centre} fill="url(#coast-glow)" />
      <Circle cx={centre} cy={centre} r={size / 2} fill="url(#coast-sun)" />
    </Svg>
  );
};

const SunOnTheSea: FC<SceneProps> = ({ width, height }) => {
  const ripple = useLoop({ durationMs: SEA_RIPPLE_MS, isAlternate: true, easing: 'inOut' });
  const rippling = useAnimatedStyle(() => ({
    opacity: interpolate(ripple.value, [0, 1], [1, SEA_DIM]),
    transform: [{ translateY: ripple.value * SEA_DRIFT }],
  }));
  const seaWidth = Math.min(SEA_SHARE_OF_SHORT_SIDE * Math.min(width, height), SEA_MAX);
  const seaHeight = height * SEA_HEIGHT_SHARE;
  const stripes = Math.ceil(seaHeight / SEA_PERIOD);
  return (
    <View
      style={[
        styles.sea,
        { top: height * HORIZON, left: (width - seaWidth) / 2, width: seaWidth, height: seaHeight },
      ]}
    >
      {/* The light drifts a few points with its fade; the shift is too small to see the fade move. */}
      <Animated.View style={rippling}>
        <Svg width={seaWidth} height={seaHeight}>
          <Defs>
            {/* Brightest under the sun, fading out toward the shore and the sides. */}
            <RadialGradient id="coast-sea-fade" cx="50%" cy="0%" rx="50%" ry="100%">
              <Stop offset={0.2} stopColor="#ffffff" stopOpacity={1} />
              <Stop offset={0.7} stopColor="#ffffff" stopOpacity={0} />
            </RadialGradient>
            <Mask id="coast-sea">
              <Rect width={seaWidth} height={seaHeight} fill="url(#coast-sea-fade)" />
            </Mask>
          </Defs>
          <G mask="url(#coast-sea)">
            {Array.from({ length: stripes }, (_, stripe) => (
              <Rect
                key={stripe}
                y={stripe * SEA_PERIOD}
                width={seaWidth}
                height={SEA_STRIPE}
                fill={SEA_COLOR}
              />
            ))}
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

type PalmProps = {
  readonly height: number;
  readonly side: 'left' | 'right';
  readonly overhang: number;
};

const Palm: FC<PalmProps> = ({ height, side, overhang }) => {
  const width = height * PALM_ASPECT;
  const placement = side === 'left' ? { left: -overhang } : { right: -overhang };
  // The right palm is the left one turned around, as on the web.
  const mirror = side === 'right' ? 'translate(200 0) scale(-1 1)' : undefined;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={PALM_VIEW_BOX}
      style={[styles.palm, placement]}
      opacity={PALM_OPACITY}
    >
      <G transform={mirror} fill={PALM_COLOR}>
        {PALM_PATHS.map((path) => (
          <Path key={path} d={path} />
        ))}
      </G>
    </Svg>
  );
};

const styles = StyleSheet.create({
  sun: {
    position: 'absolute',
  },
  sea: {
    position: 'absolute',
    overflow: 'hidden',
  },
  palm: {
    position: 'absolute',
    bottom: 0,
  },
});
