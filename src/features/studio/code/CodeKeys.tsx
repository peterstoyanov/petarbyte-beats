import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { codeSymbols, type SoundSuggestions } from '@/domain/languages/typingHelp';
import { useMessages } from '@/features/language/LanguageProvider';
import { feelTick } from '@/platform/haptics';
import { SIDEWAYS_ROW } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CODE_MESSAGES } from './codeMessages';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const SYMBOL_FONT_SIZE = 18;
const NAME_FONT_SIZE = 13;

type CodeKeysProps = {
  readonly language: CodeLanguage;
  readonly suggestions: SoundSuggestions;
  /** Puts text in at the cursor, finishing as many characters before it as `replacing` says. */
  readonly onInsert: (text: string, replacing?: number) => void;
};

/**
 * Keys over the phone's keyboard for typing code: the symbols the code needs most, which a phone
 * keeps on its second page, and after `Drums.` or `Instruments.` the names of the sounds that fit
 * what is typed.
 */
export const CodeKeys: FC<CodeKeysProps> = memo(({ language, suggestions, onInsert }) => {
  const styles = useStyles();
  const words = useMessages(CODE_MESSAGES);
  return (
    <View style={styles.keys}>
      {suggestions.names.length > 0 && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={words.soundNames}
          style={SIDEWAYS_ROW}
          contentContainerStyle={styles.names}
        >
          {suggestions.names.map((name) => (
            <Key
              key={name}
              label={name}
              spoken={words.type(name)}
              isName
              onPress={() => onInsert(name, suggestions.typed)}
            />
          ))}
        </ScrollView>
      )}
      <View accessibilityRole="toolbar" accessibilityLabel={words.symbols} style={styles.symbols}>
        {codeSymbols(language).map((symbol) => (
          <Key
            key={symbol}
            label={symbol}
            spoken={words.type(symbol)}
            onPress={() => onInsert(symbol)}
          />
        ))}
      </View>
    </View>
  );
});
CodeKeys.displayName = 'CodeKeys';

type KeyProps = {
  readonly label: string;
  readonly spoken: string;
  readonly isName?: boolean;
  readonly onPress: () => void;
};

const Key: FC<KeyProps> = ({ label, spoken, isName = false, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      onPress={() => {
        feelTick();
        onPress();
      }}
      style={({ pressed }) => [
        isName ? styles.name : styles.symbol,
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={isName ? styles.nameLabel : styles.symbolLabel}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, radius, codeFont }: Theme) =>
  StyleSheet.create({
    keys: {
      gap: spacing.xs,
      paddingVertical: spacing.xs,
      backgroundColor: colors.bar,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    names: {
      gap: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    symbols: {
      flexDirection: 'row',
      gap: spacing.xs,
      paddingHorizontal: spacing.xs,
    },
    symbol: {
      flex: 1,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.step,
      backgroundColor: colors.row,
    },
    name: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderRadius: radius.tab,
      backgroundColor: colors.row,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    symbolLabel: {
      fontFamily: codeFont,
      fontSize: SYMBOL_FONT_SIZE,
      color: colors.label,
    },
    nameLabel: {
      fontFamily: codeFont,
      fontSize: NAME_FONT_SIZE,
      color: colors.label,
    },
  }),
);
