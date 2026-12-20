import { useEffect, useEffectEvent, type FC } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';

import { plainTextOf, type CoachText } from '@/domain/coach/coachText';
import type { Lesson } from '@/domain/coach/lessons';
import { lessonsIn } from '@/domain/coach/lessonWords';
import type { CoachContext } from '@/domain/coach/topics';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { COACH_MESSAGES } from './coachMessages';
import { CoachWords } from './CoachWords';
import type { LessonRun } from './useLesson';

type LessonBannerProps = {
  readonly lesson: LessonRun;
  readonly context: CoachContext;
};

/**
 * The lesson under way, above the studio's views: what to do now and its buttons, or what the
 * lesson taught once it is done. Each new step is read to a screen reader.
 */
export const LessonBanner: FC<LessonBannerProps> = ({ lesson, context }) => {
  const styles = useStyles();
  const words = useMessages(COACH_MESSAGES);
  const { locale } = useLanguage();
  const lessons = lessonsIn(locale);
  const { state } = lesson;
  const text = textOf(lesson, lessons, context);
  const heading = headingOf(lesson, lessons, words.lesson);
  const spoken = text === undefined ? undefined : `${heading} ${plainTextOf(text)}`;
  const announce = useEffectEvent(() => {
    if (spoken !== undefined) AccessibilityInfo.announceForAccessibility(spoken);
  });
  // A step is read once when it comes, not again at every edit or count that leaves it on screen.
  const stepKey =
    state.kind === 'step' ? `${state.place.lesson}:${state.place.step}` : `${state.kind}`;
  useEffect(() => announce(), [stepKey]);

  if (text === undefined) return null;
  return (
    <View accessibilityRole="summary" style={styles.banner}>
      <View style={styles.header}>
        <Text style={styles.heading}>{heading}</Text>
        <Button label="✕" spoken={words.lesson.stop} onPress={lesson.stop} />
      </View>
      <ScrollView style={styles.words}>
        <CoachWords text={text} />
      </ScrollView>
      <LessonButtons lesson={lesson} lessons={lessons} words={words.lesson} />
    </View>
  );
};

type LessonWords = (typeof COACH_MESSAGES)['en']['lesson'];

type LessonButtonsProps = {
  readonly lesson: LessonRun;
  readonly lessons: readonly Lesson[];
  readonly words: LessonWords;
};

const LessonButtons: FC<LessonButtonsProps> = ({ lesson, lessons, words }) => {
  const styles = useStyles();
  const { state } = lesson;
  if (state.kind === 'finished') {
    const next = state.lesson + 1;
    return (
      <View style={styles.buttons}>
        {next < lessons.length && <Button label={words.next} onPress={() => lesson.start(next)} />}
        <Button label={words.close} onPress={lesson.stop} />
      </View>
    );
  }
  if (state.kind !== 'step') return null;
  const { goal, help, show } = state.step;
  const gotIt = lessons[state.place.lesson]?.steps[state.place.step]?.goal;
  return (
    <View style={styles.buttons}>
      {goal.kind === 'read' && (
        <Button label={gotIt?.kind === 'read' ? gotIt.label : goal.label} onPress={lesson.next} />
      )}
      {help !== undefined && <Button label={words.help} onPress={lesson.help} />}
      {show !== undefined && <Button label={words.show} onPress={lesson.show} />}
    </View>
  );
};

const headingOf = (
  { state }: LessonRun,
  lessons: readonly Lesson[],
  words: LessonWords,
): string => {
  if (state.kind === 'finished') {
    return words.finished(state.lesson + 1, lessons[state.lesson]?.title ?? '');
  }
  if (state.kind !== 'step') return '';
  const { lesson, step } = state.place;
  const stepCount = lessons[lesson]?.steps.length ?? 0;
  const passed = state.isFreshlyPassed ? words.passed : '';
  return `${passed}${words.heading(lesson + 1, lessons.length, step + 1, stepCount)}`;
};

/** The step's words in the language, as the lesson in that language says them. */
const textOf = (
  { state }: LessonRun,
  lessons: readonly Lesson[],
  context: CoachContext,
): CoachText | undefined => {
  if (state.kind === 'finished') return lessons[state.lesson]?.ending;
  if (state.kind !== 'step') return undefined;
  const step = lessons[state.place.lesson]?.steps[state.place.step] ?? state.step;
  return step.say(context);
};

/** The banner leaves the studio room for its views, and scrolls a long step. */
const MAX_WORDS_HEIGHT = 160;

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    banner: {
      gap: spacing.sm,
      marginHorizontal: spacing.lg,
      marginTop: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    heading: {
      ...typography.footnote,
      flex: 1,
      color: colors.secondaryLabel,
    },
    words: {
      maxHeight: MAX_WORDS_HEIGHT,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
  }),
);
