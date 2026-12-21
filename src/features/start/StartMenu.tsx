import type { FC, ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { THEMES } from '@/domain/classics/classics';
import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import type { MakerPath } from '@/domain/start/makerPath';
import { useMessages } from '@/features/language/LanguageProvider';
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
import { START_MESSAGES } from './startMessages';

type StartMenuProps = {
  /** What the person came to make, which sets the headline and the order of the cards. */
  readonly path: MakerPath;
  /** Whether a song is in progress, to carry on with first. */
  readonly hasDraft: boolean;
  readonly onContinue: () => void;
  readonly onRecord: () => void;
  readonly onNewBeat: () => void;
  readonly onPlay: () => void;
  readonly onOpenSongs: () => void;
  readonly onLearn: () => void;
  readonly onOpenClassics: () => void;
  readonly onOpenTour: () => void;
  readonly onOpenManifesto: () => void;
  /** Floppy, when he has dropped by with a tip; nothing when he stays away. */
  readonly floppy?: ReactNode;
  readonly onChangePath: () => void;
  readonly onChangeLook: () => void;
  readonly onChangeLanguage: () => void;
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
  onPlay,
  onOpenSongs,
  onLearn,
  onOpenClassics,
  onOpenTour,
  onOpenManifesto,
  floppy,
  onChangePath,
  onChangeLook,
  onChangeLanguage,
  onOpenAbout,
}) => {
  const styles = useStyles();
  const layout = START_LAYOUTS[path];
  const words = useMessages(START_MESSAGES);
  const { cards: cardWords } = words;
  const cards = {
    record: { key: 'record', ...cardWords.record, onPress: onRecord },
    new: {
      key: 'new',
      ...(layout.newBeat === 'write' ? cardWords.writeABeat : cardWords.tapABeat),
      onPress: onNewBeat,
    },
    play: { key: 'play', ...cardWords.play, onPress: onPlay },
    songs: {
      key: 'songs',
      title: cardWords.songs.title,
      about: cardWords.songs.about(PRESETS.length, GENRE_IDS.length),
      onPress: onOpenSongs,
    },
    learn: {
      key: 'learn',
      title: cardWords.learn.title,
      about: cardWords.learn.about(LESSONS.length),
      onPress: onLearn,
    },
    classics: {
      key: 'classics',
      title: cardWords.classics.title,
      about: cardWords.classics.about(THEMES.length),
      onPress: onOpenClassics,
    },
  } as const satisfies Record<StartCardKey, StartChoice>;
  const choices: readonly StartChoice[] = [
    ...(hasDraft ? [{ key: 'continue', ...cardWords.continue, onPress: onContinue }] : []),
    ...layout.cards.map((key) => cards[key]),
  ];

  const afterCards = PARTS_BEFORE_CARDS + choices.length;

  return (
    <StartFrame headline={words.layouts[path].headline} lead={words.layouts[path].lead}>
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
        <DiscoverTile {...words.tour} onPress={onOpenTour} />
        <DiscoverTile {...words.manifesto} onPress={onOpenManifesto} />
      </Rise>
      <Rise order={afterCards + 1} style={styles.footer}>
        <FooterLink
          label={words.footer.path}
          spoken={words.footer.pathSpoken}
          onPress={onChangePath}
        />
        <FooterLink
          label={words.footer.look}
          spoken={words.footer.lookSpoken}
          onPress={onChangeLook}
        />
        <FooterLink
          label={words.footer.language}
          spoken={words.footer.languageSpoken}
          onPress={onChangeLanguage}
        />
        <FooterLink label={words.footer.about} onPress={onOpenAbout} />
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
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: spacing.xl,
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
