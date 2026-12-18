import type { FC } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LANGUAGE_NAMES } from '@/domain/languages/codeLanguages';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

/** What the person can start with, as the web studio's welcome asks. */
export type WelcomeChoice = 'listen' | 'first-beat' | 'code' | 'producer';

const PRESSED_SCALE = 0.98;
const IS_IOS = Platform.OS === 'ios';
const MARK_SIZE = 40;
const BOOK_TITLE = 'Make music with code';

/** The web's four starts. */
const CHOICES = [
  {
    choice: 'listen',
    mark: '▶︎',
    title: 'Listen first',
    about: 'Play a full song and watch the grid and the code light up',
  },
  {
    choice: 'first-beat',
    mark: '1',
    title: 'Make my first beat',
    about: 'A short lesson with the coach: a kick, a clap, a loop. No experience needed',
  },
  {
    choice: 'code',
    mark: '{ }',
    title: 'Write music with code',
    about: `Type a beat in ${LANGUAGE_NAMES} and hear it play`,
  },
  {
    choice: 'producer',
    mark: '☰',
    title: 'I know music software',
    about: 'The channel rack, piano roll and mixer you already know',
  },
] as const satisfies readonly {
  readonly choice: WelcomeChoice;
  readonly mark: string;
  readonly title: string;
  readonly about: string;
}[];

type WelcomeSheetProps = {
  /** Kept mounted and shown or hidden, so it slides away as it closes. */
  readonly isVisible: boolean;
  readonly onChoose: (choice: WelcomeChoice) => void;
  readonly onOpenBook: () => void;
  readonly onClose: () => void;
};

/** The web studio's welcome: what the studio is, and four ways to start. */
export const WelcomeSheet: FC<WelcomeSheetProps> = ({
  isVisible,
  onChoose,
  onOpenBook,
  onClose,
}) => {
  const styles = useStyles();
  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="welcome"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Button label="Close" spoken="Close the welcome" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.kicker}>PETARBYTE BEATS</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Make music. Read it as code.
          </Text>
          <Text style={styles.lead}>
            A music studio where every beat is also a program. What do you want to do first?
          </Text>
          <View style={styles.choices}>
            {CHOICES.map(({ choice, mark, title, about }) => (
              <Pressable
                key={choice}
                accessibilityRole="button"
                accessibilityLabel={`${title}. ${about}`}
                onPress={() => onChoose(choice)}
                style={({ pressed }) => [styles.choice, IS_IOS && pressed && styles.pressed]}
              >
                <Text style={styles.mark}>{mark}</Text>
                <View style={styles.texts}>
                  <Text style={styles.choiceTitle}>{title}</Text>
                  <Text style={styles.about}>{about}</Text>
                </View>
              </Pressable>
            ))}
          </View>
          <Text style={styles.small}>
            Come back here any time with Learn on the start screen. Want the theory too? Read{' '}
            <Text accessibilityRole="link" onPress={onOpenBook} style={styles.link}>
              {BOOK_TITLE}
            </Text>
            .
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      padding: spacing.lg,
    },
    content: {
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    title: {
      ...typography.body,
      fontSize: 28,
      color: colors.accent,
      textShadowColor: colors.glow,
      textShadowRadius: 10,
    },
    lead: {
      ...typography.callout,
      color: colors.label,
    },
    choices: {
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: MIN_TOUCH_TARGET,
      padding: spacing.md,
      ...surfaces.panel,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    mark: {
      ...typography.body,
      width: MARK_SIZE,
      height: MARK_SIZE,
      lineHeight: MARK_SIZE,
      textAlign: 'center',
      borderRadius: radius.tab,
      overflow: 'hidden',
      color: colors.onAccent,
      backgroundColor: colors.accent,
    },
    texts: {
      flex: 1,
      gap: spacing.xs,
    },
    choiceTitle: {
      ...typography.body,
      color: colors.label,
    },
    about: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    small: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    link: {
      color: colors.accent,
      textDecorationLine: 'underline',
    },
  }),
);
