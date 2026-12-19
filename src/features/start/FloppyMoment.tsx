import { useEffect, type FC } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { FloppyArt } from '@/features/studio/helper/FloppyArt';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { tipText, type FloppyTip } from './floppyTips';
import { START_MESSAGES } from './startMessages';

/** He stands beside his words, larger than in the studio, since here he has come to say hello. */
const ART_WIDTH = 52;
const ART_HEIGHT = 57;
const NAME = 'Floppy';

type FloppyMomentProps = {
  readonly tip: FloppyTip;
  readonly onShowMe: () => void;
  readonly onDismiss: () => void;
};

/** Floppy, dropping by the start screen with one thing worth knowing, and the way to it. */
export const FloppyMoment: FC<FloppyMomentProps> = ({ tip, onShowMe, onDismiss }) => {
  const styles = useStyles();
  const words = useMessages(START_MESSAGES).floppy;
  const text = tipText(words.tips, tip.id);
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`${NAME}: ${text}`);
  }, [text]);

  return (
    <View style={styles.moment}>
      <FloppyArt width={ART_WIDTH} height={ART_HEIGHT} />
      <View style={styles.words}>
        <Text style={styles.name}>{NAME.toUpperCase()}</Text>
        <Text style={styles.text}>{text}</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint={text}
            hitSlop={spacing.sm}
            onPress={onShowMe}
            style={styles.action}
          >
            <Text style={styles.showMe}>{words.showMe}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={words.notNowSpoken}
            hitSlop={spacing.sm}
            onPress={onDismiss}
            style={styles.action}
          >
            <Text style={styles.notNow}>{words.notNow}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis }: Theme) =>
  StyleSheet.create({
    moment: {
      ...surfaces.panel,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.xs,
    },
    words: {
      flex: 1,
      gap: spacing.xs,
    },
    name: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    text: {
      ...typography.subhead,
      color: colors.label,
    },
    actions: {
      flexDirection: 'row',
      gap: spacing.lg,
    },
    action: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
    },
    showMe: {
      ...typography.subhead,
      ...emphasis,
      color: colors.accent,
    },
    notNow: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
  }),
);
