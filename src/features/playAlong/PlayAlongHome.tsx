import { memo, useCallback, useMemo, type FC } from 'react';
import {
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
  type SectionListRenderItem,
} from 'react-native';

import { LEVELS, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel } from '@/domain/classics/quiz';
import type { PlayAlongBest, PlayAlongBests } from '@/domain/playAlong/bests';
import { StarShape } from '@/features/classics/Stars';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { READABLE_COLUMN } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

import { PLAY_ALONG_MESSAGES } from './playAlongMessages';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const MOST_STARS = 3;
const STAR_SIZE = 14;
/** Every row and level title, drawn at once: there are few enough. */
const ROWS = THEMES.length + LEVELS.length;

type LevelSection = {
  readonly index: number;
  readonly name: string;
  readonly data: readonly ClassicTheme[];
};

type PlayAlongHomeProps = {
  readonly bests: PlayAlongBests;
  readonly onOpenTheme: (theme: ClassicTheme) => void;
};

/**
 * The themes to play along with, in the levels of Learn the classics, easiest first, each with
 * the best it has been played in time. Every one is open: playing along is its own reward.
 */
export const PlayAlongHome: FC<PlayAlongHomeProps> = ({ bests, onOpenTheme }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const sections = useMemo(
    () =>
      LEVELS.map((level): LevelSection => ({
        index: level.index,
        name: level.name,
        data: level.themes,
      })),
    [],
  );
  const renderTheme: SectionListRenderItem<ClassicTheme, LevelSection> = useCallback(
    ({ item }) => <ThemeRow theme={item} best={bests[item.id]} onOpen={onOpenTheme} />,
    [bests, onOpenTheme],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(theme) => theme.id}
      renderItem={renderTheme}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" style={styles.levelName}>
          {section.index + 1} · {section.name}
        </Text>
      )}
      ListHeaderComponent={<Text style={styles.lead}>{words.homeLead}</Text>}
      initialNumToRender={ROWS}
      stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.list}
    />
  );
};

type ThemeRowProps = {
  readonly theme: ClassicTheme;
  readonly best: PlayAlongBest | undefined;
  readonly onOpen: (theme: ClassicTheme) => void;
};

const ThemeRow: FC<ThemeRowProps> = memo(({ theme, best, onOpen }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { locale } = useLanguage();
  const words = PLAY_ALONG_MESSAGES[locale];
  const label = choiceLabel(theme, locale);
  const stars = best?.stars ?? 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${theme.movement}`}
      accessibilityHint={best === undefined ? words.notPlayed : words.best(stars)}
      android_ripple={ripples.over}
      onPress={() => onOpen(theme)}
      style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
    >
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{label}</Text>
        <Text numberOfLines={1} style={styles.rowAbout}>
          {theme.movement}
        </Text>
      </View>
      <View style={styles.stars}>
        {Array.from({ length: MOST_STARS }, (_, index) => (
          <StarShape key={index} isEarned={index < stars} size={STAR_SIZE} />
        ))}
      </View>
    </Pressable>
  );
});
ThemeRow.displayName = 'ThemeRow';

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    list: {
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    lead: {
      ...typography.body,
      color: colors.label,
    },
    levelName: {
      ...typography.footnote,
      paddingTop: spacing.xl,
      paddingBottom: spacing.xs,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    row: {
      ...surfaces.panel,
      minHeight: MIN_TOUCH_TARGET,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    rowText: {
      flex: 1,
      gap: spacing.xs,
    },
    rowTitle: {
      ...typography.body,
      color: colors.label,
    },
    rowAbout: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    stars: {
      flexDirection: 'row',
      gap: 2,
    },
  }),
);
