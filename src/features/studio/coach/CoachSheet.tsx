import { useCallback, useEffect, useMemo, useRef, useState, type FC } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CoachAction } from '@/domain/coach/coachCommands';
import { plainTextOf } from '@/domain/coach/coachText';
import { useMessages } from '@/features/language/LanguageProvider';
import { EVERY_ORIENTATION, SIDEWAYS_ROW } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { CoachMessage } from './CoachMessage';
import { COACH_MESSAGES } from './coachMessages';
import { LessonList } from './LessonList';
import type { ChatMessage, CoachChat, Suggestion } from './useCoachChat';

type CoachTab = 'chat' | 'lessons';

type CoachSheetProps = {
  readonly chat: CoachChat;
  readonly lessonsDone: ReadonlySet<number>;
  readonly onAction: (action: CoachAction) => void;
  readonly onClose: () => void;
};

/**
 * The coach in a sheet over the studio: the chat, with questions to tap and a field to ask in, and
 * the list of lessons.
 */
export const CoachSheet: FC<CoachSheetProps> = ({ chat, lessonsDone, onAction, onClose }) => {
  const styles = useStyles();
  const theme = useTheme();
  const words = useMessages(COACH_MESSAGES);
  const tabs = useMemo<readonly Choice<CoachTab>[]>(
    () => [
      { value: 'chat', label: words.tabs.chat },
      { value: 'lessons', label: words.tabs.lessons },
    ],
    [words],
  );
  const [tab, setTab] = useState<CoachTab>('chat');
  const [question, setQuestion] = useState('');
  const log = useRef<ScrollViewInstance>(null);
  const { ask } = chat;

  const send = useCallback(() => {
    ask(question);
    setQuestion('');
  }, [ask, question]);
  useAnnounceAnswers(chat.messages);
  const startLesson = useCallback(
    (lesson: number) =>
      onAction({ label: words.tabs.lessons, command: { kind: 'startLesson', lesson } }),
    [onAction, words],
  );
  const showLatest = useCallback(() => log.current?.scrollToEnd({ animated: true }), []);

  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="coach"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.heading}>
            {words.title}
          </Text>
          <Button label={words.done} spoken={words.close} onPress={onClose} />
        </View>
        <ChoiceChips name={words.title} choices={tabs} selected={tab} onSelect={setTab} />
        {tab === 'lessons' && <LessonList done={lessonsDone} onStart={startLesson} />}
        {tab === 'chat' && (
          <KeyboardAvoidingView behavior="padding" style={styles.body}>
            <ScrollView
              ref={log}
              style={styles.logArea}
              contentContainerStyle={styles.log}
              keyboardDismissMode="interactive"
              onContentSizeChange={showLatest}
            >
              {chat.messages.map((message) => (
                <CoachMessage key={message.id} message={message} onAction={onAction} />
              ))}
            </ScrollView>
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              style={SIDEWAYS_ROW}
              contentContainerStyle={styles.suggestions}
            >
              {chat.suggestions.map((suggestion) => (
                <SuggestionChip key={suggestion.label} suggestion={suggestion} onAsk={ask} />
              ))}
            </ScrollView>
            <View style={styles.askRow}>
              <TextInput
                value={question}
                onChangeText={setQuestion}
                onSubmitEditing={send}
                placeholder={chat.askHint}
                placeholderTextColor={theme.colors.secondaryLabel}
                returnKeyType="send"
                accessibilityLabel={words.yourQuestion}
                style={styles.field}
              />
              <Button label={words.ask} isDisabled={question.trim().length === 0} onPress={send} />
            </View>
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </Modal>
  );
};

/** Reads each new answer aloud to a screen reader, as a chat does. */
const useAnnounceAnswers = (messages: readonly ChatMessage[]): void => {
  const latest = messages.at(-1);
  useEffect(() => {
    if (latest?.from !== 'coach') return;
    const title = latest.title === undefined ? '' : `${latest.title}. `;
    AccessibilityInfo.announceForAccessibility(title + plainTextOf(latest.text));
  }, [latest]);
};

type SuggestionChipProps = {
  readonly suggestion: Suggestion;
  readonly onAsk: (question: string) => void;
};

const SuggestionChip: FC<SuggestionChipProps> = ({ suggestion, onAsk }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onAsk(suggestion.question)}
      style={styles.chip}
    >
      <Text style={styles.chipLabel}>{suggestion.label}</Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.lg,
    },
    heading: {
      ...typography.body,
      color: colors.label,
    },
    body: {
      flex: 1,
    },
    // The chat takes the room left above the suggestions.
    logArea: {
      flex: 1,
    },
    log: {
      gap: spacing.md,
      padding: spacing.lg,
    },
    suggestions: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    chip: {
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      ...surfaces.panel,
    },
    chipLabel: {
      ...typography.subhead,
      color: colors.label,
    },
    askRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
    },
    field: {
      ...typography.body,
      flex: 1,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      borderRadius: radius.tab,
      borderCurve: 'continuous',
      color: colors.label,
      backgroundColor: colors.row,
    },
  }),
);
