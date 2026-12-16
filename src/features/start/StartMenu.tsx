import type { FC } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LESSONS } from '@/domain/coach/lessons';
import { PRESETS } from '@/presets/catalog';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { StartCard } from './StartCard';

type StartMenuProps = {
  /** Whether a song is in progress, to carry on with first. */
  readonly hasDraft: boolean;
  readonly onContinue: () => void;
  readonly onRecord: () => void;
  readonly onNewBeat: () => void;
  readonly onOpenSongs: () => void;
  readonly onLearn: () => void;
  readonly onChangeLook: () => void;
  readonly onOpenAbout: () => void;
};

type StartChoice = {
  readonly key: string;
  readonly title: string;
  readonly about: string;
  readonly onPress: () => void;
};

/**
 * The first screen: what the app is in one line, and the few things to do with it, numbered and
 * large. The song in progress comes first when there is one; otherwise a beat of the person's own
 * sounds does.
 */
export const StartMenu: FC<StartMenuProps> = ({
  hasDraft,
  onContinue,
  onRecord,
  onNewBeat,
  onOpenSongs,
  onLearn,
  onChangeLook,
  onOpenAbout,
}) => {
  const styles = useStyles();
  const choices: readonly StartChoice[] = [
    ...(hasDraft
      ? [
          {
            key: 'continue',
            title: 'Your song',
            about: 'Carry on where you left off',
            onPress: onContinue,
          },
        ]
      : []),
    {
      key: 'record',
      title: 'Your sounds',
      about: 'Record a knock, a clap and a tick. Get beats made of them',
      onPress: onRecord,
    },
    {
      key: 'new',
      title: 'New beat',
      about: 'An empty grid. Tap the steps and hear them at once',
      onPress: onNewBeat,
    },
    {
      key: 'songs',
      title: 'Songs',
      about: `${PRESETS.length} beats and classics. Play one, then make it yours`,
      onPress: onOpenSongs,
    },
    {
      key: 'learn',
      title: 'Learn',
      about: `${LESSONS.length} lessons with the coach, from the first kick to a full song`,
      onPress: onLearn,
    },
  ];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>PETARBYTE BEATS</Text>
          <Text accessibilityRole="header" style={styles.headline}>
            Make a beat.{'\n'}Read it as code.
          </Text>
          <Text style={styles.lead}>
            Every beat you make here is also a C# program. Pick where to start.
          </Text>
        </View>
        <View style={styles.choices}>
          {choices.map((choice, index) => (
            <StartCard
              key={choice.key}
              number={String(index + 1).padStart(2, '0')}
              title={choice.title}
              about={choice.about}
              isMain={index === 0}
              onPress={choice.onPress}
            />
          ))}
        </View>
        <View style={styles.footer}>
          <FooterLink label="Look" spoken="Change the look" onPress={onChangeLook} />
          <FooterLink label="About and credits" onPress={onOpenAbout} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

type FooterLinkProps = {
  readonly label: string;
  readonly spoken?: string;
  readonly onPress: () => void;
};

const FooterLink: FC<FooterLinkProps> = ({ label, spoken, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      hitSlop={spacing.sm}
      onPress={onPress}
      style={styles.footerLink}
    >
      <Text style={styles.footerLabel}>{label}</Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      gap: spacing.xl,
      padding: spacing.lg,
    },
    hero: {
      gap: spacing.sm,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    headline: {
      ...typography.display,
      fontWeight: '800',
      color: colors.accent,
      textShadowColor: colors.glow,
      textShadowRadius: 12,
    },
    lead: {
      ...typography.callout,
      color: colors.label,
    },
    choices: {
      gap: spacing.md,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xl,
    },
    footerLink: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
    },
    footerLabel: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
  }),
);
