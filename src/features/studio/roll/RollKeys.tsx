import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { NoteRange } from '@/domain/editing/noteDrag';
import { noteName, pitchClassOf, type MidiNote } from '@/domain/music/notes';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

import { isBlackKey, KEYS_WIDTH, pitchesFromTop, ROLL_ROW_HEIGHT } from './rollLayout';
import { ROLL_MESSAGES } from './rollMessages';

/** The share of a key's width that is the key itself; the rest holds the key-root marker. */
const KEY_SHARE = 0.65;
const ROOT_MARK_WIDTH = 3;
/** A pressed key dims on iOS, as a key going down; Android ripples instead. */
const PRESSED_OPACITY = 0.6;
const IS_IOS = Platform.OS === 'ios';

type RollKeysProps = {
  readonly range: NoteRange;
  /** The pitch class of the song key's root, marked on its keys; undefined without a key. */
  readonly keyRoot: number | undefined;
  readonly onPressKey: (midi: MidiNote) => void;
};

/**
 * The piano keys beside the roll, a key per row: tap one to hear it. Every C is named, and only
 * the Cs are offered to screen readers, so swiping past the keys takes a few steps, not sixty.
 */
export const RollKeys: FC<RollKeysProps> = memo(({ range, keyRoot, onPressKey }) => {
  const styles = useStyles();
  const words = useMessages(ROLL_MESSAGES);
  const ripples = useRipples();
  return (
    <View style={styles.keys}>
      {pitchesFromTop(range).map((midi) => (
        <Pressable
          key={midi}
          accessible={pitchClassOf(midi) === 0}
          importantForAccessibility={pitchClassOf(midi) === 0 ? 'yes' : 'no-hide-descendants'}
          accessibilityRole="button"
          accessibilityLabel={words.hear(noteName(midi))}
          android_ripple={ripples.over}
          onPress={() => onPressKey(midi)}
          style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
        >
          <View style={styles.marker}>
            {keyRoot === pitchClassOf(midi) && <View testID="key-root" style={styles.root} />}
          </View>
          <View style={[styles.key, isBlackKey(midi) ? styles.black : styles.white]}>
            {pitchClassOf(midi) === 0 && (
              <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.name}>
                {noteName(midi)}
              </Text>
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
});
RollKeys.displayName = 'RollKeys';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    keys: {
      width: KEYS_WIDTH,
    },
    row: {
      height: ROLL_ROW_HEIGHT,
      flexDirection: 'row',
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    marker: {
      flex: 1 - KEY_SHARE,
      alignItems: 'flex-end',
      justifyContent: 'center',
      paddingRight: spacing.xs / 2,
    },
    root: {
      width: ROOT_MARK_WIDTH,
      height: ROLL_ROW_HEIGHT - spacing.xs,
      borderRadius: ROOT_MARK_WIDTH / 2,
      backgroundColor: colors.accent,
    },
    key: {
      flex: KEY_SHARE,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    white: {
      backgroundColor: colors.pianoWhiteKey,
    },
    black: {
      backgroundColor: colors.pianoBlackKey,
    },
    name: {
      ...typography.caption,
      color: colors.pianoKeyName,
    },
  }),
);
