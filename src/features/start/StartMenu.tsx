import type { FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { THEMES } from '@/domain/classics/classics';
import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import type { MakerPath } from '@/domain/start/makerPath';
import { PRESETS } from '@/presets/catalog';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Rise } from '@/ui/Rise';

import { START_LAYOUTS, type StartCardKey } from './makerPaths';
import { StartCard } from './StartCard';
import { FRAME_PARTS, StartFrame } from './StartFrame';

type StartMenuProps = {
  /** What the person came to make, which sets the headline and the order of the cards. */
  readonly path: MakerPath;
  /** Whether a song is in progress, to carry on with first. */
  readonly hasDraft: boolean;
  readonly onContinue: () => void;
  readonly onRecord: () => void;
  readonly onNewBeat: () => void;
  readonly onOpenSongs: () => void;
  readonly onLearn: () => void;
  readonly onOpenClassics: () => void;
  readonly onChangePath: () => void;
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
 * The start screen: what the app is to this person in one line, and the few things to do with it,
 * numbered and large. The song in progress comes first when there is one; after it, the cards come
 * in the order the person's path puts them.
 */
export const StartMenu: FC<StartMenuProps> = ({
  path,
  hasDraft,
  onContinue,
  onRecord,
  onNewBeat,
  onOpenSongs,
  onLearn,
  onOpenClassics,
  onChangePath,
  onChangeLook,
  onOpenAbout,
}) => {
  const styles = useStyles();
  const layout = START_LAYOUTS[path];
  const cards = {
    record: {
      key: 'record',
      title: 'Your sounds',
      about: 'Knock, clap, tap a cup. Get beats made of your sounds',
      onPress: onRecord,
    },
    new: { key: 'new', ...layout.newBeat, onPress: onNewBeat },
    songs: {
      key: 'songs',
      title: 'Songs',
      about: `${PRESETS.length} songs, ${GENRE_IDS.length} genres and the classics. Play one, then make it yours`,
      onPress: onOpenSongs,
    },
    learn: {
      key: 'learn',
      title: 'Learn',
      about: `${LESSONS.length} lessons with the coach, from the first kick to a full song`,
      onPress: onLearn,
    },
    classics: {
      key: 'classics',
      title: 'Learn the classics',
      about: `${THEMES.length} themes from the great symphonies. Hear them, play them, read them, code them`,
      onPress: onOpenClassics,
    },
  } as const satisfies Record<StartCardKey, StartChoice>;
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
    ...layout.cards.map((key) => cards[key]),
  ];

  return (
    <StartFrame headline={layout.headline} lead={layout.lead}>
      <View style={styles.choices}>
        {choices.map((choice, index) => (
          <Rise key={choice.key} order={FRAME_PARTS + index}>
            <StartCard
              number={String(index + 1).padStart(2, '0')}
              title={choice.title}
              about={choice.about}
              isMain={index === 0}
              onPress={choice.onPress}
            />
          </Rise>
        ))}
      </View>
      <Rise order={FRAME_PARTS + choices.length} style={styles.footer}>
        <FooterLink label="Path" spoken="Change what you want to make" onPress={onChangePath} />
        <FooterLink label="Look" spoken="Change the look" onPress={onChangeLook} />
        <FooterLink label="About and credits" onPress={onOpenAbout} />
      </Rise>
    </StartFrame>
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
