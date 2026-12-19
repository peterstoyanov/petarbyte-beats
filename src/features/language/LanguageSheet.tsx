import type { FC } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LOCALE_NAMES, LOCALES } from '@/domain/i18n/locales';
import { feelTick } from '@/platform/haptics';
import type { LanguageChoice } from '@/storage/languageFile';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { LANGUAGE_MESSAGES } from './languageMessages';
import { useLanguage } from './LanguageProvider';

const PRESSED_SCALE = 0.98;
const IS_IOS = Platform.OS === 'ios';
const CHOICES: readonly LanguageChoice[] = ['phone', ...LOCALES];

type LanguageSheetProps = {
  /** Kept mounted and shown or hidden, so it slides away as it closes. */
  readonly isVisible: boolean;
  readonly onClose: () => void;
};

/**
 * The languages the app speaks, each in its own words, and the phone's own, which follows the
 * phone's setting. A language picked is shown at once, behind the sheet too.
 */
export const LanguageSheet: FC<LanguageSheetProps> = ({ isVisible, onClose }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { locale, choice, phoneLocale, choose } = useLanguage();
  const words = LANGUAGE_MESSAGES[locale];
  const pick = (next: LanguageChoice) => {
    feelTick();
    choose(next);
  };

  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="languages"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {words.title}
          </Text>
          <Button label={words.close} spoken={words.closeSpoken} onPress={onClose} />
        </View>
        <ScrollView accessibilityRole="radiogroup" contentContainerStyle={styles.content}>
          {CHOICES.map((each) => {
            const isCurrent = each === choice;
            const name = each === 'phone' ? words.phone : LOCALE_NAMES[each];
            return (
              <Pressable
                key={each}
                accessibilityRole="radio"
                accessibilityState={{ checked: isCurrent }}
                android_ripple={ripples.over}
                onPress={() => pick(each)}
                style={({ pressed }) => [
                  styles.row,
                  isCurrent && styles.current,
                  IS_IOS && pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.name, isCurrent && styles.onCurrent]}>{name}</Text>
                {each === 'phone' && (
                  <Text style={[styles.detail, isCurrent && styles.onCurrent]}>
                    {words.phoneNow(LOCALE_NAMES[phoneLocale])}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.lg,
    },
    title: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    content: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    row: {
      ...surfaces.panel,
      minHeight: MIN_TOUCH_TARGET + spacing.md,
      justifyContent: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    current: {
      ...surfaces.buttonOn,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    name: {
      ...typography.body,
      color: colors.label,
    },
    detail: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    onCurrent: {
      color: colors.onAccent,
    },
  }),
);
