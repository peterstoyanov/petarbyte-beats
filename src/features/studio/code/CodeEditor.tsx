import { Fragment, memo, useMemo, type FC } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { CodeProblem } from '@/domain/csharp/parseSongCode';
import { CODE_COLORS } from '@/theme/codeColors';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import { CODE_FONT, CODE_LINE_HEIGHT, Tokens } from './CodeLine';

type CodeEditorProps = {
  readonly text: string;
  readonly problem: CodeProblem | undefined;
  readonly onChange: (text: string) => void;
};

/**
 * The song's code to edit, colored as it is typed. What is wrong with it, if anything, shows
 * under it, as the web studio's "Line 3: ..." does.
 */
export const CodeEditor: FC<CodeEditorProps> = memo(({ text, problem, onChange }) => {
  // A TextInput takes styled text as one Text, which holds every line in its colors.
  const colored = useMemo(
    () => (
      <Text>
        {text.split('\n').map((line, index) => (
          <Fragment key={index}>
            {index > 0 && '\n'}
            <Tokens text={line} />
          </Fragment>
        ))}
      </Text>
    ),
    [text],
  );

  return (
    <View style={styles.editor}>
      {problem !== undefined && (
        <Text selectable accessibilityRole="alert" style={styles.problem}>
          Line {problem.line}: {problem.message}
        </Text>
      )}
      <TextInput
        testID="code-editor"
        accessibilityLabel="The song as C# code. Edit it and the beat changes."
        multiline
        autoFocus
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        textAlignVertical="top"
        onChangeText={onChange}
        style={[styles.field, problem !== undefined && styles.wrong]}
      >
        {colored}
      </TextInput>
    </View>
  );
});
CodeEditor.displayName = 'CodeEditor';

const PROBLEM_BORDER_WIDTH = 1;

const styles = StyleSheet.create({
  editor: {
    flex: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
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
    fontFamily: CODE_FONT,
    color: CODE_COLORS.text,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    borderWidth: PROBLEM_BORDER_WIDTH,
    borderColor: CODE_COLORS.background,
    backgroundColor: CODE_COLORS.background,
  },
  wrong: {
    borderColor: colors.destructive,
  },
});
