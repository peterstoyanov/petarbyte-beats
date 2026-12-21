import { memo, useLayoutEffect, useRef, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  GestureDetector,
  useManualGesture,
  type GestureTouchEvent,
} from 'react-native-gesture-handler';

import { pitchClassOf, noteName, type MidiNote } from '@/domain/music/notes';
import { keyAt, type KeyboardLayout, type KeyPlace } from '@/domain/play/keyboard';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const WHITE_RADIUS = 10;
const BLACK_RADIUS = 6;
/** The hairline between two white keys. */
const KEY_GAP = 2;
/** How long a key tapped by a screen reader sounds, in ms. */
const SPOKEN_TAP_MS = 400;
/** The screen reader's taps play as touches of their own, apart from the fingers'. */
const SPOKEN_TOUCH = -1_000_000;
/** A lit white key keeps a little of its white, so its name stays readable. */
const LIT_WHITE_OPACITY = 0.85;
/** The mark along the top of a key to play next. */
const HINT_HEIGHT = 6;

type PlayKeyboardProps = {
  readonly layout: KeyboardLayout;
  readonly sounding: ReadonlySet<MidiNote>;
  /** Keys to play next, marked along their top edge, as Play along shows its notes landing. */
  readonly hinted?: ReadonlySet<MidiNote>;
  /** The color the keys light in: the instrument's group, as in the studio. */
  readonly color: string;
  readonly spoken: string;
  readonly onTouchDown: (touch: number, midi: MidiNote) => void;
  readonly onTouchMove: (touch: number, midi: MidiNote | undefined) => void;
  readonly onTouchUp: (touch: number) => void;
};

/**
 * The play screen's piano. Every finger is followed on its own, so chords sound and a finger slid
 * across the keys plays each one it reaches; a key sounds the moment a finger lands. A screen
 * reader reaches each key as a button.
 */
export const PlayKeyboard: FC<PlayKeyboardProps> = memo(
  ({ layout, sounding, hinted, color, spoken, onTouchDown, onTouchMove, onTouchUp }) => {
    const styles = useStyles();
    // The gesture reads the latest layout and handlers, so it is made once.
    const latest = useRef({ layout, onTouchDown, onTouchMove, onTouchUp });
    useLayoutEffect(() => {
      latest.current = { layout, onTouchDown, onTouchMove, onTouchUp };
    });
    const each = (
      event: GestureTouchEvent,
      act: (touch: number, midi: MidiNote | undefined) => void,
    ) =>
      event.changedTouches.forEach((touch) =>
        act(touch.id, keyAt(latest.current.layout, touch.x, touch.y)),
      );
    const gesture = useManualGesture({
      runOnJS: true,
      testID: 'play-keys',
      onTouchesDown: (event) =>
        each(event, (touch, midi) => {
          if (midi !== undefined) latest.current.onTouchDown(touch, midi);
        }),
      onTouchesMove: (event) =>
        each(event, (touch, midi) => latest.current.onTouchMove(touch, midi)),
      onTouchesUp: (event) => each(event, (touch) => latest.current.onTouchUp(touch)),
      onTouchesCancel: (event) => each(event, (touch) => latest.current.onTouchUp(touch)),
    });

    const tapForScreenReader = (midi: MidiNote) => {
      onTouchDown(SPOKEN_TOUCH, midi);
      setTimeout(() => onTouchUp(SPOKEN_TOUCH), SPOKEN_TAP_MS);
    };

    return (
      <GestureDetector gesture={gesture}>
        <View
          accessibilityLabel={spoken}
          style={[styles.keys, { width: layout.width, height: layout.height }]}
        >
          {layout.keys.map((key) => (
            <Key
              key={key.midi}
              place={key}
              isLit={sounding.has(key.midi)}
              isHinted={hinted?.has(key.midi) === true}
              color={color}
              onTap={tapForScreenReader}
            />
          ))}
        </View>
      </GestureDetector>
    );
  },
);
PlayKeyboard.displayName = 'PlayKeyboard';

type KeyProps = {
  readonly place: KeyPlace;
  readonly isLit: boolean;
  readonly isHinted: boolean;
  readonly color: string;
  readonly onTap: (midi: MidiNote) => void;
};

const Key: FC<KeyProps> = ({ place, isLit, isHinted, color, onTap }) => {
  const styles = useStyles();
  const { midi, isBlack, x, width, height } = place;
  const name = noteName(midi);
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected: isLit }}
      onAccessibilityTap={() => onTap(midi)}
      style={[
        isBlack ? styles.black : styles.white,
        isBlack
          ? { left: x, width, height }
          : { left: x + KEY_GAP / 2, width: width - KEY_GAP, height },
        isLit && (isBlack ? { backgroundColor: color } : styles.pressedWhite),
      ]}
    >
      {isHinted && !isLit && <View style={[styles.hint, { backgroundColor: color }]} />}
      {isLit && !isBlack && (
        <View style={[StyleSheet.absoluteFill, styles.lit, { backgroundColor: color }]} />
      )}
      {!isBlack && pitchClassOf(midi) === 0 && (
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.name}>
          {name}
        </Text>
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    keys: {
      position: 'relative',
    },
    white: {
      position: 'absolute',
      top: 0,
      overflow: 'hidden',
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: spacing.md,
      borderBottomLeftRadius: WHITE_RADIUS,
      borderBottomRightRadius: WHITE_RADIUS,
      backgroundColor: colors.pianoWhiteKey,
      // A key's front edge catches the light, as on a real one.
      borderBottomWidth: 4,
      borderBottomColor: colors.outline,
    },
    pressedWhite: {
      borderBottomWidth: 1,
    },
    hint: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: HINT_HEIGHT,
    },
    lit: {
      opacity: LIT_WHITE_OPACITY,
    },
    black: {
      position: 'absolute',
      top: 0,
      borderBottomLeftRadius: BLACK_RADIUS,
      borderBottomRightRadius: BLACK_RADIUS,
      backgroundColor: colors.pianoBlackKey,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.outline,
      boxShadow: '0 3px 6px rgba(0, 0, 0, 0.45)',
    },
    name: {
      ...typography.caption,
      color: colors.pianoKeyName,
    },
  }),
);
