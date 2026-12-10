import { memo, useEffect, type FC } from 'react';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

/** The web studio's Floppy in Beats: pink, in headphones. His drawing is the web's, point for point. */
const BODY = { top: '#f472b6', bottom: '#a21caf' } as const;
const INK = '#1e1b4b';
const CUSHION = '#fb923c';
/** He bobs up and down, and blinks now and then, as on the web. */
const BOB_HEIGHT = 4;
const BOB_MS = 1600;
const BLINK_EVERY_MS = 4600;
const BLINK_MS = 140;
const EYE_HEIGHT = 6;
const EYE_CLOSED = 0.6;

type FloppyArtProps = {
  readonly width: number;
  readonly height: number;
};

/** Floppy, the helper: a little floppy disk with a face, drawn and moving as on the web. */
export const FloppyArt: FC<FloppyArtProps> = memo(({ width, height }) => {
  const bob = useSharedValue(0);
  const eye = useSharedValue(EYE_HEIGHT);
  useEffect(() => {
    bob.value = withRepeat(
      withTiming(-BOB_HEIGHT, {
        duration: BOB_MS,
        easing: Easing.inOut(Easing.ease),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
    );
    eye.value = withRepeat(
      withSequence(
        withTiming(EYE_HEIGHT, { duration: BLINK_EVERY_MS - BLINK_MS * 2 }),
        withTiming(EYE_CLOSED, { duration: BLINK_MS }),
        withTiming(EYE_HEIGHT, { duration: BLINK_MS }),
      ),
      -1,
      false,
      undefined,
      ReduceMotion.System,
    );
  }, [bob, eye]);

  const bobbing = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const blinking = useAnimatedProps(() => ({ ry: eye.value }));

  return (
    <Animated.View style={[{ width, height }, bobbing]}>
      <Svg width={width} height={height} viewBox="0 0 100 110">
        <Defs>
          <LinearGradient id="floppy-body" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={BODY.top} />
            <Stop offset="1" stopColor={BODY.bottom} />
          </LinearGradient>
        </Defs>
        <Ellipse cx={50} cy={106} rx={24} ry={3.5} fill="rgba(0,0,0,0.35)" />
        <G>
          <Rect x={34} y={90} width={9} height={14} rx={4.5} fill={INK} />
          <Rect x={57} y={90} width={9} height={14} rx={4.5} fill={INK} />
          <Path
            d="M14 62 Q4 66 6 78"
            fill="none"
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Path
            d="M86 60 Q98 52 96 40"
            fill="none"
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Circle cx={96} cy={38} r={4} fill="#fde68a" />
          <Path
            d="M18 12 H76 L86 22 V86 Q86 92 80 92 H20 Q14 92 14 86 V18 Q14 12 18 12 Z"
            fill="url(#floppy-body)"
            stroke={INK}
            strokeWidth={2}
          />
          <Rect
            x={32}
            y={12}
            width={36}
            height={22}
            rx={2}
            fill="#d6dbe4"
            stroke={INK}
            strokeWidth={1.5}
          />
          <Rect x={54} y={15} width={8} height={15} rx={1.5} fill="#5b6475" />
          <Rect x={22} y={40} width={56} height={44} rx={6} fill="#f8fafc" />
          <Rect x={22} y={40} width={56} height={7} rx={3} fill={BODY.top} opacity={0.55} />
          <AnimatedEllipse cx={39} cy={60} rx={4.6} animatedProps={blinking} fill={INK} />
          <AnimatedEllipse cx={61} cy={60} rx={4.6} animatedProps={blinking} fill={INK} />
          <Circle cx={40.6} cy={57.6} r={1.5} fill="#ffffff" />
          <Circle cx={62.6} cy={57.6} r={1.5} fill="#ffffff" />
          <Circle cx={31} cy={69} r={3.4} fill="#fda4af" opacity={0.8} />
          <Circle cx={69} cy={69} r={3.4} fill="#fda4af" opacity={0.8} />
          <Path
            d="M43 70 Q50 75 57 70"
            fill="none"
            stroke={INK}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <Rect x={18} y={80} width={6} height={7} rx={1} fill={INK} opacity={0.55} />
          <Path
            d="M14 40 C14 6 86 6 86 40"
            fill="none"
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Rect x={4} y={34} width={14} height={24} rx={6} fill={INK} />
          <Rect x={82} y={34} width={14} height={24} rx={6} fill={INK} />
          <Rect x={7} y={38} width={6} height={16} rx={3} fill={CUSHION} />
          <Rect x={87} y={38} width={6} height={16} rx={3} fill={CUSHION} />
        </G>
      </Svg>
    </Animated.View>
  );
});
FloppyArt.displayName = 'FloppyArt';
