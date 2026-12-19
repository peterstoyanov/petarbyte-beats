import { useCallback, useEffect, useMemo, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ClassicTheme } from '@/domain/classics/classics';
import { codeQuiz, type CodeBlank } from '@/domain/classics/quiz';
import { parseNote } from '@/domain/music/notes';
import { seededRandom } from '@/domain/random/seededRandom';
import { useMessages } from '@/features/language/LanguageProvider';
import { feelPress, feelTick } from '@/platform/haptics';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { CLASSICS_MESSAGES } from './classicsMessages';

const BLANK = '____';

type CodePracticeProps = {
  readonly theme: ClassicTheme;
  /** Picks the blanks and their choices; a new seed, with a new key, is a new try. */
  readonly seed: number;
  readonly onHear: (midi: number) => void;
  /** Tells the screen the note of the blank to fill, to light it on the staff. */
  readonly onNext: (soundingIndex: number | undefined) => void;
  readonly onEarn: () => void;
};

/**
 * The theme's first pattern as the studio's code, with a few notes left blank. Each blank's note is
 * lit on the staff, to be read there and picked from notes close to it: reading music and reading
 * code, at once.
 */
export const CodePractice: FC<CodePracticeProps> = ({ theme, seed, onHear, onNext, onEarn }) => {
  const styles = useStyles();
  const words = useMessages(CLASSICS_MESSAGES).code;
  const { codeFont, tokenColors } = useTheme();
  const lines = useMemo(() => codeQuiz(theme, seededRandom(seed)), [theme, seed]);
  const blanks = useMemo(
    () => lines.flatMap((line) => (line.blank === undefined ? [] : [line.blank])),
    [lines],
  );
  const [filled, setFilled] = useState(0);
  const [wrong, setWrong] = useState<string | undefined>(undefined);
  const current: CodeBlank | undefined = blanks[filled];

  useEffect(() => onNext(current?.noteIndex), [current, onNext]);

  const choose = useCallback(
    (choice: string) => {
      if (current === undefined) return;
      const midi = parseNote(choice);
      if (midi !== undefined) onHear(midi);
      if (choice !== current.answer) {
        setWrong(choice);
        feelPress();
        return;
      }
      feelTick();
      setWrong(undefined);
      setFilled(filled + 1);
      if (filled + 1 === blanks.length) onEarn();
    },
    [current, filled, blanks.length, onHear, onEarn],
  );

  const code = { fontFamily: codeFont, color: tokenColors.plain };

  return (
    <View style={styles.practice}>
      <Text accessibilityLiveRegion="polite" style={styles.status}>
        {current === undefined
          ? words.done
          : [words.which(filled + 1, blanks.length), wrong === undefined ? '' : words.not(wrong)]
              .filter((part) => part !== '')
              .join(' ')}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.codeFrame}>
        <View style={styles.code}>
          {lines.map((line, index) => {
            if (line.blank === undefined) {
              return (
                <Text key={index} style={[styles.line, code]}>
                  {line.text}
                </Text>
              );
            }
            const order = blanks.indexOf(line.blank);
            const isFilled = order < filled;
            const isCurrent = order === filled;
            return (
              <Text key={index} style={[styles.line, code]}>
                {line.blank.before}
                <Text
                  style={[isFilled && { color: tokenColors.string }, isCurrent && styles.current]}
                >
                  {isFilled ? line.blank.answer : BLANK}
                </Text>
                {line.blank.after}
              </Text>
            );
          })}
        </View>
      </ScrollView>
      {current !== undefined && (
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {current.choices.map((choice) => (
            <View key={choice} style={styles.choice}>
              <Button
                label={choice}
                spoken={words.noteSpoken(choice)}
                onPress={() => choose(choice)}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    practice: {
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    status: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    codeFrame: {
      borderRadius: radius.card,
      backgroundColor: colors.codeBackground,
    },
    code: {
      padding: spacing.md,
      gap: 2,
    },
    line: {
      ...typography.footnote,
    },
    current: {
      color: colors.onAccent,
      backgroundColor: colors.accent,
    },
    choices: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    choice: {
      flex: 1,
    },
  }),
);
