import { memo, useMemo, type FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { splitTokensAt, tokenizeLine, type CodeToken } from '@/domain/csharp/codeTokens';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { useMessages } from '@/features/language/LanguageProvider';
import { CODE_COLORS, NOTE_LINE_OPACITY } from '@/theme/codeColors';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CODE_MESSAGES } from './codeMessages';
import { CODE_LINE_HEIGHT, CODE_MAX_FONT_SCALE } from './codeText';
import type { LineLight } from './lineLight';
import { TokenText } from './TokenText';

const NOTE_MARK_WIDTH = 3;

type CodeLineProps = {
  /** From 1, as the coach numbers it. */
  readonly lineNumber: number;
  readonly text: string;
  readonly language: CodeLanguage;
  readonly light: LineLight | undefined;
  /** The color of the channel a lit note line plays on. */
  readonly noteColor: string | undefined;
  readonly onExplain: (line: string, lineNumber: number) => void;
};

/** One line of the code, colored, lit while what it plays sounds, and explained on a long press. */
export const CodeLine: FC<CodeLineProps> = memo(
  ({ lineNumber, text, language, light, noteColor, onExplain }) => {
    const tokens = useMemo(() => tokenizeLine(text, language), [text, language]);
    const words = useMessages(CODE_MESSAGES);
    const actions = useMemo(() => [{ name: 'longpress', label: words.explain }], [words.explain]);
    const explain = () => onExplain(text, lineNumber);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={words.line(lineNumber, text.trim() || words.empty)}
        accessibilityHint={words.explainHint}
        accessibilityActions={actions}
        onAccessibilityAction={explain}
        onLongPress={explain}
      >
        <LineBody tokens={tokens} light={light} noteColor={noteColor} />
      </Pressable>
    );
  },
);
CodeLine.displayName = 'CodeLine';

type LineBodyProps = {
  readonly tokens: readonly CodeToken[];
  readonly light: LineLight | undefined;
  readonly noteColor: string | undefined;
};

const LineBody: FC<LineBodyProps> = ({ tokens, light, noteColor }) => {
  const styles = useStyles();
  if (light?.kind === 'step') {
    const { before, at, after } = splitTokensAt(tokens, light.column);
    return (
      <View style={[styles.line, light.isHit && styles.hitLine]}>
        <Text maxFontSizeMultiplier={CODE_MAX_FONT_SCALE} style={styles.code}>
          <TokenText tokens={before} />
          <Text style={light.isHit ? styles.stepOn : styles.stepAt}>{at?.text}</Text>
          <TokenText tokens={after} />
        </Text>
      </View>
    );
  }
  const isNoteLit = light?.kind === 'note' && noteColor !== undefined;
  return (
    <View style={styles.line}>
      {isNoteLit && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: noteColor,
              opacity: light.isStart ? NOTE_LINE_OPACITY.start : NOTE_LINE_OPACITY.sounding,
            },
          ]}
        />
      )}
      {isNoteLit && light.isStart && (
        <View style={[styles.noteMark, { backgroundColor: noteColor }]} />
      )}
      <Text maxFontSizeMultiplier={CODE_MAX_FONT_SCALE} style={styles.code}>
        <TokenText tokens={tokens} />
      </Text>
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography, codeFont }: Theme) =>
  StyleSheet.create({
    line: {
      minHeight: CODE_LINE_HEIGHT,
      justifyContent: 'center',
    },
    hitLine: {
      backgroundColor: CODE_COLORS.hitLine,
    },
    code: {
      ...typography.footnote,
      fontFamily: codeFont,
      color: colors.codeText,
    },
    stepOn: {
      color: CODE_COLORS.onStepOn,
      backgroundColor: CODE_COLORS.stepOn,
    },
    stepAt: {
      color: colors.codeText,
      backgroundColor: CODE_COLORS.stepAt,
    },
    noteMark: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: NOTE_MARK_WIDTH,
    },
  }),
);
