import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Lesson } from '@/domain/coach/lessons';
import { lessonsIn } from '@/domain/coach/lessonWords';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { COACH_MESSAGES } from './coachMessages';

const PRESSED_OPACITY = 0.6;
const IS_IOS = Platform.OS === 'ios';

type LessonListProps = {
  readonly done: ReadonlySet<number>;
  readonly onStart: (lesson: number) => void;
};

/** Every lesson, with those done ticked, as the web coach's list of lessons. */
export const LessonList: FC<LessonListProps> = memo(({ done, onStart }) => {
  const styles = useStyles();
  const { locale } = useLanguage();
  const words = useMessages(COACH_MESSAGES);
  const lessons = lessonsIn(locale);
  return (
    <ScrollView contentContainerStyle={styles.list}>
      <Text style={styles.progress}>{words.list.progress(done.size, lessons.length)}</Text>
      {lessons.map((lesson, index) => (
        <LessonRow
          // The lessons never move, so each one's place is who it is.
          key={index}
          lesson={lesson}
          number={index + 1}
          isDone={done.has(index)}
          onStart={() => onStart(index)}
        />
      ))}
    </ScrollView>
  );
});
LessonList.displayName = 'LessonList';

type LessonRowProps = {
  readonly lesson: Lesson;
  readonly number: number;
  readonly isDone: boolean;
  readonly onStart: () => void;
};

const LessonRow: FC<LessonRowProps> = ({ lesson, number, isDone, onStart }) => {
  const styles = useStyles();
  const { list } = useMessages(COACH_MESSAGES);
  const about = list.about(lesson.music, lesson.code);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.row(number, lesson.title, isDone)} ${about}`}
      onPress={onStart}
      style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={[styles.badge, isDone && styles.done]}>{isDone ? '✓' : number}</Text>
      <View style={styles.texts}>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.about}>{about}</Text>
      </View>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    list: {
      gap: spacing.sm,
      padding: spacing.lg,
    },
    progress: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: MIN_TOUCH_TARGET,
      padding: spacing.md,
      ...surfaces.panel,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    badge: {
      ...typography.body,
      minWidth: spacing.xl,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
      color: colors.secondaryLabel,
    },
    done: {
      color: colors.accent,
    },
    texts: {
      flex: 1,
      gap: spacing.xs,
    },
    title: {
      ...typography.body,
      color: colors.label,
    },
    about: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
  }),
);
