import { Fragment, memo, useCallback, useMemo, useRef, useState, type FC } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputSelectionChangeEvent,
} from 'react-native';

import { tokenizeLine } from '@/domain/csharp/codeTokens';
import type { CodeProblem } from '@/domain/csharp/parseSongCode';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { insertText, soundSuggestions, type TextSelection } from '@/domain/languages/typingHelp';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CodeKeys } from './CodeKeys';
import { CODE_MESSAGES } from './codeMessages';
import { CODE_LINE_HEIGHT, CODE_MAX_FONT_SCALE } from './codeText';
import { TokenText } from './TokenText';

const PROBLEM_BORDER_WIDTH = 1;

type CodeEditorProps = {
  readonly text: string;
  readonly language: CodeLanguage;
  readonly problem: CodeProblem | undefined;
  readonly onChange: (text: string) => void;
};

/**
 * The song's code to edit, colored as it is typed. What is wrong with it, if anything, shows
 * above it, as the web studio's "Line 3: ..." does. Under it, over the keyboard, are keys for the
 * code's symbols and the names of the sounds.
 */
export const CodeEditor: FC<CodeEditorProps> = memo(({ text, language, problem, onChange }) => {
  const styles = useStyles();
  const words = useMessages(CODE_MESSAGES);
  const lines = useMemo(() => text.split('\n'), [text]);
  const field = useRef<TextInputInstance>(null);
  const [selection, setSelection] = useState<TextSelection>({
    start: text.length,
    end: text.length,
  });
  const onSelectionChange = useCallback(
    (event: TextInputSelectionChangeEvent) => setSelection(event.nativeEvent.selection),
    [],
  );
  const suggestions = useMemo(
    () => soundSuggestions(text.slice(0, selection.start), language),
    [text, selection.start, language],
  );
  const insert = useCallback(
    (inserted: string, replacing = 0) => {
      const after = insertText(text, selection, inserted, replacing);
      onChange(after.text);
      const cursor = { start: after.cursor, end: after.cursor };
      setSelection(cursor);
      // The field takes the new text on its next draw; the cursor goes after the insert then.
      requestAnimationFrame(() => field.current?.setSelection(cursor.start, cursor.end));
    },
    [text, selection, onChange],
  );

  return (
    <View style={styles.editor}>
      {problem !== undefined && (
        <Text
          selectable
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.problem}
        >
          {words.line(problem.line, problem.message)}
        </Text>
      )}
      <TextInput
        ref={field}
        testID="code-editor"
        accessibilityLabel={words.songCode}
        accessibilityHint={words.songCodeHint}
        multiline
        autoFocus
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        textAlignVertical="top"
        maxFontSizeMultiplier={CODE_MAX_FONT_SCALE}
        onChangeText={onChange}
        onSelectionChange={onSelectionChange}
        style={[styles.field, problem !== undefined && styles.wrong]}
      >
        {/* A TextInput takes styled text as one Text, which holds every line in its colors. */}
        <Text>
          {lines.map((line, index) => (
            <Fragment key={index}>
              {index > 0 && '\n'}
              <ColoredLine line={line} language={language} />
            </Fragment>
          ))}
        </Text>
      </TextInput>
      {/* As wide as the screen, right over the keyboard. */}
      <View style={styles.keys}>
        <CodeKeys language={language} suggestions={suggestions} onInsert={insert} />
      </View>
    </View>
  );
});
CodeEditor.displayName = 'CodeEditor';

type ColoredLineProps = {
  readonly line: string;
  readonly language: CodeLanguage;
};

/** A line of the code being edited; only a line that changed is colored again. */
const ColoredLine: FC<ColoredLineProps> = memo(({ line, language }) => {
  const tokens = useMemo(() => tokenizeLine(line, language), [line, language]);
  return <TokenText tokens={tokens} />;
});
ColoredLine.displayName = 'ColoredLine';

const useStyles = themedStyles(({ colors, typography, radius, codeFont }: Theme) =>
  StyleSheet.create({
    editor: {
      flex: 1,
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    keys: {
      marginHorizontal: -spacing.lg,
    },
    problem: {
      ...typography.subhead,
      color: colors.destructive,
    },
    field: {
      ...typography.footnote,
      flex: 1,
      padding: spacing.md,
      lineHeight: CODE_LINE_HEIGHT,
      fontFamily: codeFont,
      color: colors.codeText,
      borderRadius: radius.card,
      borderCurve: 'continuous',
      borderWidth: PROBLEM_BORDER_WIDTH,
      borderColor: colors.codeBackground,
      backgroundColor: colors.codeBackground,
    },
    wrong: {
      borderColor: colors.destructive,
    },
  }),
);
