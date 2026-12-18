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

import { LEVELS, STARS_TO_OPEN_NEXT, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import {
  isLevelOpen,
  STARS,
  starsInLevel,
  starsOf,
  totalStars,
  type ClassicsProgress,
  type Star,
} from '@/domain/classics/progress';
import { choiceLabel } from '@/domain/classics/quiz';
import { READABLE_COLUMN } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

import { useClassicsProgress } from './ClassicsProvider';
import { Stars } from './Stars';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const LOCKED_OPACITY = 0.45;
const ALL_STARS = THEMES.length * STARS.length;
/**
 * Every row and level title, drawn at once: there are few enough, and a quick fling down the list
 * then never shows a blank space.
 */
const ROWS = THEMES.length + LEVELS.length;

type LevelSection = {
  readonly index: number;
  readonly name: string;
  readonly isOpen: boolean;
  readonly stars: number;
  readonly data: readonly ClassicTheme[];
};

type ClassicsHomeProps = {
  readonly onOpenTheme: (theme: ClassicTheme) => void;
  readonly onOpenQuiz: () => void;
};

/**
 * Learn the classics: the themes of the great symphonies in five levels, easiest first, each named
 * for a tempo. Stars earned in a level open the next. Name that symphony waits at the top, for a
 * quick game by ear.
 */
export const ClassicsHome: FC<ClassicsHomeProps> = ({ onOpenTheme, onOpenQuiz }) => {
  const styles = useStyles();
  const { progress } = useClassicsProgress();
  const sections = useMemo(() => sectionsOf(progress), [progress]);

  const renderTheme: SectionListRenderItem<ClassicTheme, LevelSection> = useCallback(
    ({ item, section }) => (
      <ThemeRow
        theme={item}
        earned={starsOf(progress, item)}
        isOpen={section.isOpen}
        onOpen={onOpenTheme}
      />
    ),
    [progress, onOpenTheme],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={themeKey}
      renderItem={renderTheme}
      renderSectionHeader={renderLevelTitle}
      ListHeaderComponent={<Intro stars={totalStars(progress)} onOpenQuiz={onOpenQuiz} />}
      initialNumToRender={ROWS}
      stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.list}
    />
  );
};

const sectionsOf = (progress: ClassicsProgress): LevelSection[] =>
  LEVELS.map((level) => ({
    index: level.index,
    name: level.name,
    isOpen: isLevelOpen(progress, LEVELS, level.index),
    stars: starsInLevel(progress, level),
    data: level.themes,
  }));

const themeKey = (theme: ClassicTheme): string => theme.id;

const renderLevelTitle = ({ section }: { section: LevelSection }) => (
  <LevelTitle section={section} />
);

type IntroProps = {
  readonly stars: number;
  readonly onOpenQuiz: () => void;
};

const Intro: FC<IntroProps> = ({ stars, onOpenQuiz }) => {
  const styles = useStyles();
  const ripples = useRipples();
  return (
    <View style={styles.intro}>
      <Text style={styles.lead}>
        {THEMES.length} themes from the great symphonies. Hear each one, play it, read it, then
        write it as code.
      </Text>
      <Text style={styles.count}>
        {stars} of {ALL_STARS} stars
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Hear a theme and pick the symphony it is from"
        android_ripple={ripples.over}
        onPress={onOpenQuiz}
        style={({ pressed }) => [styles.quiz, IS_IOS && pressed && styles.pressed]}
      >
        <Text style={styles.quizTitle}>Name that symphony</Text>
        <Text style={styles.quizAbout}>Ten themes by ear. How many do you know?</Text>
      </Pressable>
    </View>
  );
};

type LevelTitleProps = {
  readonly section: LevelSection;
};

const LevelTitle: FC<LevelTitleProps> = ({ section }) => {
  const styles = useStyles();
  const before = LEVELS[section.index - 1];
  return (
    <View style={styles.levelTitle}>
      <View style={styles.levelLine}>
        <Text accessibilityRole="header" style={styles.levelName}>
          {section.index + 1} · {section.name}
        </Text>
        <Text style={styles.levelStars}>
          {section.stars} of {section.data.length * STARS.length}
        </Text>
      </View>
      {!section.isOpen && before !== undefined && (
        <Text style={styles.lock}>
          Earn {STARS_TO_OPEN_NEXT} stars in {before.name} to open it
        </Text>
      )}
    </View>
  );
};

type ThemeRowProps = {
  readonly theme: ClassicTheme;
  readonly earned: readonly Star[];
  readonly isOpen: boolean;
  readonly onOpen: (theme: ClassicTheme) => void;
};

const ThemeRow: FC<ThemeRowProps> = memo(({ theme, earned, isOpen, onOpen }) => {
  const styles = useStyles();
  const ripples = useRipples();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${choiceLabel(theme)}, ${theme.movement}`}
      accessibilityHint={isOpen ? `${earned.length} of ${STARS.length} stars` : 'Locked'}
      accessibilityState={{ disabled: !isOpen }}
      disabled={!isOpen}
      android_ripple={ripples.over}
      onPress={() => onOpen(theme)}
      style={({ pressed }) => [
        styles.row,
        !isOpen && styles.locked,
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{choiceLabel(theme)}</Text>
        <Text numberOfLines={1} style={styles.rowAbout}>
          {theme.movement}
        </Text>
      </View>
      <Stars earned={earned} />
    </Pressable>
  );
});
ThemeRow.displayName = 'ThemeRow';

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis }: Theme) =>
  StyleSheet.create({
    list: {
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    intro: {
      gap: spacing.md,
    },
    lead: {
      ...typography.body,
      color: colors.label,
    },
    count: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.accent,
    },
    quiz: {
      ...surfaces.panel,
      ...surfaces.glow,
      borderColor: colors.accent,
      minHeight: MIN_TOUCH_TARGET,
      padding: spacing.lg,
      gap: spacing.xs,
    },
    quizTitle: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    quizAbout: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    levelTitle: {
      paddingTop: spacing.xl,
      paddingBottom: spacing.xs,
      gap: spacing.xs,
    },
    levelLine: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    levelName: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    levelStars: {
      ...typography.footnote,
      fontVariant: ['tabular-nums'],
      color: colors.secondaryLabel,
    },
    lock: {
      ...typography.subhead,
      color: colors.tertiaryLabel,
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
    locked: {
      opacity: LOCKED_OPACITY,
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
  }),
);
