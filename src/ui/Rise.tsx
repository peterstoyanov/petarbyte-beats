import type { FC, PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, ReduceMotion } from 'react-native-reanimated';

/** How long a part takes to settle. */
const RISE_MS = 460;
/** How long after the part before it a part starts: close enough to read as one movement. */
export const RISE_STAGGER_MS = 55;
/** How far below its place a part starts, in points: a settle, not a slide. */
const RISE_DISTANCE = 14;
/** Fast at first and long in the landing, as a critically damped spring moves. */
const SETTLE = Easing.bezier(0.2, 0.8, 0.2, 1);

type RiseProps = PropsWithChildren<{
  /** Its place in the order the parts of a screen arrive in, from 0. */
  readonly order: number;
  readonly style?: StyleProp<ViewStyle>;
}>;

/**
 * A part of a screen that arrives with the rest: it fades in and settles into its place, a beat
 * after the part before it. It can be pressed while it moves. When the system reduces motion it is
 * simply there.
 */
export const Rise: FC<RiseProps> = ({ order, style, children }) => (
  <Animated.View entering={riseAt(order)} style={style}>
    {children}
  </Animated.View>
);

const riseAt = (order: number) =>
  FadeInDown.duration(RISE_MS)
    .delay(order * RISE_STAGGER_MS)
    .easing(SETTLE)
    .withInitialValues({ opacity: 0, transform: [{ translateY: RISE_DISTANCE }] })
    .reduceMotion(ReduceMotion.System);
