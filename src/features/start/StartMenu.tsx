import type { FC, ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { THEMES } from '@/domain/classics/classics';
import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import type { MakerPath } from '@/domain/start/makerPath';
import { PRESETS } from '@/presets/catalog';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';
import { Rise, RISE_STAGGER_MS } from '@/ui/Rise';

import { BeatAsCode } from './BeatAsCode';
import { START_LAYOUTS, type StartCardKey } from './makerPaths';
import { MENU_BEAT } from './overtureBeat';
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
  readonly onOpenTour: () => void;
  readonly onOpenManifesto: () => void;
  /** Floppy, when he has dropped by with a tip; nothing when he stays away. */
  readonly floppy?: ReactNode;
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

/** iOS shows a press by shrinking what is pressed a little; Android uses its ripple instead. */
const PRESSED_SCALE = 0.97;
const IS_IOS = Platform.OS === 'ios';
/** The parts before the cards: the frame, the beat and Floppy's place. */
const PARTS_BEFORE_CARDS = FRAME_PARTS + 2;

/**
 * The start screen: what the app is to this person in one line, a beat that is code playing
 * under it, and the few things to do with it, numbered and large. The song in progress comes first
 * when there is one; after it, the cards come in the order the person's path puts them. Below
 * them, the tour of every feature and the manifesto; now and then Floppy drops by.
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
  onOpenTour,
  onOpenManifesto,
  floppy,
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

  const afterCards = PARTS_BEFORE_CARDS + choices.length;

  return (
    <StartFrame headline={layout.headline} lead={layout.lead}>
      <Rise order={FRAME_PARTS}>
        <BeatAsCode beat={MENU_BEAT} startsAtMs={FRAME_PARTS * RISE_STAGGER_MS} />
      </Rise>
      {floppy !== undefined && <Rise order={FRAME_PARTS + 1}>{floppy}</Rise>}
      <View style={styles.choices}>
        {choices.map((choice, index) => (
          <Rise key={choice.key} order={PARTS_BEFORE_CARDS + index}>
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
      <Rise order={afterCards} style={styles.discover}>
        <DiscoverTile
          title="What it can do"
          about="Every feature, one tap from trying it"
          onPress={onOpenTour}
        />
        <DiscoverTile
          title="Manifesto"
          about="Why it is made, by Petar Stoyanov"
          onPress={onOpenManifesto}
        />
      </Rise>
      <Rise order={afterCards + 1} style={styles.footer}>
        <FooterLink label="Path" spoken="Change what you want to make" onPress={onChangePath} />
        <FooterLink label="Look" spoken="Change the look" onPress={onChangeLook} />
        <FooterLink label="About and credits" onPress={onOpenAbout} />
      </Rise>
    </StartFrame>
  );
};

type DiscoverTileProps = {
  readonly title: string;
  readonly about: string;
  readonly onPress: () => void;
};

/** A smaller way on, for when the main choices are known: half the width of a card. */
const DiscoverTile: FC<DiscoverTileProps> = ({ title, about, onPress }) => {
  const styles = useStyles();
  const ripples = useRipples();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${about}`}
      android_ripple={ripples.over}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileAbout}>{about}</Text>
    </Pressable>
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

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    choices: {
      gap: spacing.md,
    },
    discover: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    tile: {
      ...surfaces.panel,
      flex: 1,
      minHeight: MIN_TOUCH_TARGET,
      gap: spacing.xs,
      padding: spacing.md,
      overflow: 'hidden',
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    tileTitle: {
      ...typography.footnote,
      fontWeight: '700',
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.label,
    },
    tileAbout: {
      ...typography.footnote,
      color: colors.secondaryLabel,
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
