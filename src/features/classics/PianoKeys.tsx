import { memo, useEffect, useMemo, useRef, type FC, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { isWhiteKey } from '@/domain/classics/keyGame';
import { noteName, pitchClassOf, type MidiNote } from '@/domain/music/notes';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** A white key as wide as a fingertip needs, and the black keys narrower and shorter, as on a piano. */
const WHITE_WIDTH = 44;
const WHITE_HEIGHT = 156;
const BLACK_WIDTH = 28;
const BLACK_HEIGHT = 96;
const KEY_RADIUS = 6;
const LIT_BORDER = 3;

/** What a key last pressed showed: green for the note asked for, red for another. */
export type KeyFlash = {
  readonly midi: MidiNote;
  readonly isRight: boolean;
  /** Counts the presses, so pressing the same key again flashes it again. */
  readonly count: number;
};

type PianoKeysProps = {
  readonly low: MidiNote;
  readonly high: MidiNote;
  /** The key to glow, as the next note of a theme played by the guide; undefined for none. */
  readonly glowing: MidiNote | undefined;
  readonly flash: KeyFlash | undefined;
  readonly onPress: (midi: MidiNote) => void;
};

/**
 * A piano of the keys a theme needs, scrolling sideways. A key sounds as soon as a finger lands on
 * it, not when it lifts, so playing feels immediate. The glowing key stays in view.
 */
export const PianoKeys: FC<PianoKeysProps> = memo(({ low, high, glowing, flash, onPress }) => {
  const styles = useStyles();
  const scroll = useRef<ScrollViewInstance>(null);
  const { width: screenWidth } = useWindowDimensions();
  const { whites, blacks } = useMemo(() => keysBetween(low, high), [low, high]);

  const glowX = glowing === undefined ? undefined : leftOf(glowing, whites) + WHITE_WIDTH / 2;
  useEffect(() => {
    if (glowX === undefined) return;
    scroll.current?.scrollTo({ x: Math.max(0, glowX - screenWidth / 2) });
  }, [glowX, screenWidth]);

  const stateOf = (midi: MidiNote) => {
    if (flash?.midi === midi) return flash.isRight ? styles.right : styles.wrong;
    return midi === glowing ? styles.glowing : undefined;
  };

  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.keys, { width: whites.length * WHITE_WIDTH }]}>
        {whites.map((midi) => (
          <Key key={midi} midi={midi} style={[styles.white, stateOf(midi)]} onPress={onPress}>
            {(pitchClassOf(midi) === 0 || midi === glowing) && (
              <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.name}>
                {noteName(midi)}
              </Text>
            )}
          </Key>
        ))}
        {blacks.map((midi) => (
          <Key
            key={midi}
            midi={midi}
            style={[styles.black, { left: leftOf(midi, whites) - BLACK_WIDTH / 2 }, stateOf(midi)]}
            onPress={onPress}
          />
        ))}
      </View>
    </ScrollView>
  );
});
PianoKeys.displayName = 'PianoKeys';

type KeyProps = {
  readonly midi: MidiNote;
  readonly style: StyleProp<ViewStyle>;
  readonly onPress: (midi: MidiNote) => void;
  readonly children?: ReactNode;
};

const Key: FC<KeyProps> = ({ midi, style, onPress, children }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={noteName(midi)}
    onPressIn={() => onPress(midi)}
    style={style}
  >
    {children}
  </Pressable>
);

const keysBetween = (low: MidiNote, high: MidiNote) => {
  const whites: MidiNote[] = [];
  const blacks: MidiNote[] = [];
  for (let midi = low; midi <= high; midi++) (isWhiteKey(midi) ? whites : blacks).push(midi);
  return { whites, blacks };
};

/** Where a key starts across: a white key at its own place, a black key on the line between two. */
const leftOf = (midi: MidiNote, whites: readonly MidiNote[]): number =>
  whites.filter((white) => white < midi).length * WHITE_WIDTH;

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: spacing.lg,
    },
    keys: {
      height: WHITE_HEIGHT,
      flexDirection: 'row',
    },
    white: {
      width: WHITE_WIDTH,
      height: WHITE_HEIGHT,
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: spacing.sm,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.outline,
      borderBottomLeftRadius: KEY_RADIUS,
      borderBottomRightRadius: KEY_RADIUS,
      backgroundColor: colors.pianoWhiteKey,
    },
    black: {
      position: 'absolute',
      top: 0,
      width: BLACK_WIDTH,
      height: BLACK_HEIGHT,
      borderBottomLeftRadius: KEY_RADIUS / 2,
      borderBottomRightRadius: KEY_RADIUS / 2,
      backgroundColor: colors.pianoBlackKey,
    },
    glowing: {
      borderWidth: LIT_BORDER,
      borderColor: colors.accent,
    },
    right: {
      backgroundColor: colors.accent,
    },
    wrong: {
      backgroundColor: colors.destructive,
    },
    name: {
      ...typography.caption,
      color: colors.pianoKeyName,
    },
  }),
);
