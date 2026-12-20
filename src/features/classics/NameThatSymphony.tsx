import { useCallback, useEffect, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel, nameQuiz, type NameRound } from '@/domain/classics/quiz';
import { seededRandom } from '@/domain/random/seededRandom';
import { useLanguage } from '@/features/language/LanguageProvider';
import { feelPress, feelTick } from '@/platform/haptics';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { CLASSICS_MESSAGES } from './classicsMessages';
import { useThemePlayback } from './useThemePlayback';

type NameThatSymphonyProps = {
  /** Opens a theme to learn, as one just heard. */
  readonly onOpenTheme: (theme: ClassicTheme) => void;
};

/** Ten themes by ear: each plays, and the symphony it is from is picked from four. */
export const NameThatSymphony: FC<NameThatSymphonyProps> = ({ onOpenTheme }) => {
  const [game, setGame] = useState(() => gameAfter(undefined));
  const again = useCallback(() => setGame(gameAfter), []);
  return <Game key={game.count} rounds={game.rounds} onAgain={again} onOpenTheme={onOpenTheme} />;
};

type QuizGame = {
  /** Counts the games played, so each starts afresh. */
  readonly count: number;
  readonly rounds: readonly NameRound[];
};

/** A new game, with themes picked by the clock, after the one before if there was one. */
const gameAfter = (before: QuizGame | undefined): QuizGame => {
  const count = (before?.count ?? 0) + 1;
  return { count, rounds: nameQuiz(seededRandom(Date.now() + count), THEMES) };
};

type GameProps = {
  readonly rounds: readonly NameRound[];
  readonly onAgain: () => void;
  readonly onOpenTheme: (theme: ClassicTheme) => void;
};

const Game: FC<GameProps> = ({ rounds, onAgain, onOpenTheme }) => {
  const styles = useStyles();
  const { locale } = useLanguage();
  const words = CLASSICS_MESSAGES[locale].quiz;
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<ClassicTheme | undefined>(undefined);
  const round = rounds[index];

  if (round === undefined) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <Text style={styles.label}>{words.yourScore}</Text>
        <Text accessibilityRole="header" style={styles.score}>
          {words.score(score, rounds.length)}
        </Text>
        <Text style={styles.verdict}>{verdictFor(score, rounds.length, words.verdicts)}</Text>
        <Button label={words.playAgain} isProminent onPress={onAgain} />
      </ScrollView>
    );
  }

  const pick = (choice: ClassicTheme) => {
    if (picked !== undefined) return;
    setPicked(choice);
    if (choice === round.answer) {
      setScore(score + 1);
      feelTick();
    } else {
      feelPress();
    }
  };
  const next = () => {
    setPicked(undefined);
    setIndex(index + 1);
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Text style={styles.label}>{words.round(index + 1, rounds.length, score)}</Text>
      <Round
        key={round.answer.id}
        round={round}
        picked={picked}
        onPick={pick}
        onNext={next}
        onOpenTheme={onOpenTheme}
      />
    </ScrollView>
  );
};

type RoundProps = {
  readonly round: NameRound;
  readonly picked: ClassicTheme | undefined;
  readonly onPick: (choice: ClassicTheme) => void;
  readonly onNext: () => void;
  readonly onOpenTheme: (theme: ClassicTheme) => void;
};

/** One theme to hear, played as the round starts, and the four symphonies to pick it from. */
const Round: FC<RoundProps> = ({ round, picked, onPick, onNext, onOpenTheme }) => {
  const styles = useStyles();
  const { locale } = useLanguage();
  const words = CLASSICS_MESSAGES[locale].quiz;
  const { answer, choices } = round;
  const playback = useThemePlayback({ theme: answer });
  const { play } = playback;

  useEffect(() => play(), [play]);

  const learn = () => {
    playback.stop();
    onOpenTheme(answer);
  };

  return (
    <View style={styles.round}>
      <Button
        label={playback.isPlaying ? words.stop : words.hearAgain}
        spoken={playback.isPlaying ? words.stopSpoken : words.hearAgainSpoken}
        onPress={playback.isPlaying ? playback.stop : playback.play}
      />
      <Text style={styles.question}>{words.question}</Text>
      <View accessibilityRole="radiogroup" style={styles.choices}>
        {choices.map((choice) => (
          <Button
            key={choice.id}
            label={markOf(choice, answer, picked) + choiceLabel(choice, locale)}
            spoken={choiceLabel(choice, locale)}
            isDisabled={picked !== undefined && choice !== picked && choice !== answer}
            onPress={() => onPick(choice)}
          />
        ))}
      </View>
      {picked !== undefined && (
        <View accessibilityLiveRegion="polite" style={styles.answer}>
          <Text style={styles.verdict}>
            {picked === answer ? words.right : words.notQuite} {choiceLabel(answer, locale)},{' '}
            {answer.movement}.
          </Text>
          <Button label={words.next} isProminent onPress={onNext} />
          <Button label={words.learn} onPress={learn} />
        </View>
      )}
    </View>
  );
};

/** A tick on the right answer once one is picked, and a cross on a wrong pick. */
const markOf = (
  choice: ClassicTheme,
  answer: ClassicTheme,
  picked: ClassicTheme | undefined,
): string => {
  if (picked === undefined) return '';
  if (choice === answer) return '✓ ';
  return choice === picked ? '✗ ' : '';
};

type Verdicts = (typeof CLASSICS_MESSAGES)['en']['quiz']['verdicts'];

const verdictFor = (score: number, rounds: number, verdicts: Verdicts): string => {
  if (score === rounds) return verdicts.all;
  if (score >= rounds * 0.7) return verdicts.most;
  if (score >= rounds * 0.4) return verdicts.some;
  return verdicts.few;
};

const useStyles = themedStyles(({ colors, typography, emphasis }: Theme) =>
  StyleSheet.create({
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      gap: spacing.lg,
    },
    label: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    score: {
      ...typography.display,
      ...emphasis,
      color: colors.accent,
    },
    round: {
      gap: spacing.lg,
    },
    question: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    choices: {
      gap: spacing.sm,
    },
    answer: {
      gap: spacing.sm,
    },
    verdict: {
      ...typography.body,
      color: colors.label,
    },
  }),
);
