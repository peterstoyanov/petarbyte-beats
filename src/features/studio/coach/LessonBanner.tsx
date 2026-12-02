import { useEffect, useEffectEvent, type FC } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';

import { plainTextOf, type CoachText } from '@/domain/coach/coachText';
import { LESSONS } from '@/domain/coach/lessons';
import type { CoachContext } from '@/domain/coach/topics';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { PanelButton } from '../PanelButton';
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
  const { state } = lesson;
  const text = textOf(lesson, context);
  const spoken = text === undefined ? undefined : `${headingOf(lesson)} ${plainTextOf(text)}`;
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
        <Text style={styles.heading}>{headingOf(lesson)}</Text>
        <PanelButton label="✕" spoken="Stop the lesson" onPress={lesson.stop} />
      </View>
      <ScrollView style={styles.words}>
        <CoachWords text={text} />
      </ScrollView>
      <LessonButtons lesson={lesson} />
    </View>
  );
};

const LessonButtons: FC<{ readonly lesson: LessonRun }> = ({ lesson }) => {
  const styles = useStyles();
  const { state } = lesson;
  if (state.kind === 'finished') {
    const next = state.lesson + 1;
    return (
      <View style={styles.buttons}>
        {next < LESSONS.length && (
          <PanelButton label="Next lesson" onPress={() => lesson.start(next)} />
        )}
        <PanelButton label="Close" onPress={lesson.stop} />
      </View>
    );
  }
  if (state.kind !== 'step') return null;
  const { goal, help, show } = state.step;
  return (
    <View style={styles.buttons}>
      {goal.kind === 'read' && <PanelButton label={goal.label} onPress={lesson.next} />}
      {help !== undefined && <PanelButton label="Do it for me" onPress={lesson.help} />}
      {show !== undefined && <PanelButton label="Show me" onPress={lesson.show} />}
    </View>
  );
};

const headingOf = ({ state }: LessonRun): string => {
  if (state.kind === 'finished') {
    return `✓ Lesson ${state.lesson + 1} done: ${LESSONS[state.lesson]?.title ?? ''}.`;
  }
  if (state.kind !== 'step') return '';
  const { lesson, step } = state.place;
  const stepCount = LESSONS[lesson]?.steps.length ?? 0;
  const passed = state.isFreshlyPassed ? '✓ Nice. ' : '';
  return `${passed}Lesson ${lesson + 1} of ${LESSONS.length}, step ${step + 1} of ${stepCount}`;
};

const textOf = ({ state }: LessonRun, context: CoachContext): CoachText | undefined => {
  if (state.kind === 'finished') return LESSONS[state.lesson]?.ending;
  return state.kind === 'step' ? state.step.say(context) : undefined;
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
