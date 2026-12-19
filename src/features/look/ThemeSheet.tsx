import type { FC } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ThemeId } from '@/domain/look/themeIds';
import { useMessages } from '@/features/language/LanguageProvider';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { THEMES } from '@/theme/themeTokens';
import { Button } from '@/ui/Button';

import { LOOK_MESSAGES } from './lookMessages';
import { ThemeRow } from './ThemeRow';

type ThemeSheetProps = {
  /** Kept mounted and shown or hidden, so it slides away as it closes. */
  readonly isVisible: boolean;
  readonly currentId: ThemeId;
  readonly onPick: (id: ThemeId) => void;
  readonly onClose: () => void;
};

/** The web studio's seven looks, each with swatches of its own colors. */
export const ThemeSheet: FC<ThemeSheetProps> = ({ isVisible, currentId, onPick, onClose }) => {
  const styles = useStyles();
  const words = useMessages(LOOK_MESSAGES);
  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="themes"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {words.title}
          </Text>
          <Button label={words.close} spoken={words.closeSpoken} onPress={onClose} />
        </View>
        <ScrollView accessibilityRole="radiogroup" contentContainerStyle={styles.content}>
          {THEMES.map((tokens) => (
            <ThemeRow
              key={tokens.id}
              tokens={tokens}
              isCurrent={tokens.id === currentId}
              onPick={onPick}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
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
  }),
);
