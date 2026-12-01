import { memo, useMemo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { splitTokensAt, tokenizeLine } from '@/domain/csharp/codeTokens';
import { CODE_COLORS, NOTE_LINE_OPACITY } from '@/theme/codeColors';
import { typography } from '@/theme/typography';

import { CODE_FONT, CODE_LINE_HEIGHT, CODE_MAX_FONT_SCALE } from './codeText';
import type { LineLight } from './lineLight';
import { TokenText } from './TokenText';

const NOTE_MARK_WIDTH = 3;

type CodeLineProps = {
  readonly text: string;
  readonly light: LineLight | undefined;
  /** The color of the channel a lit note line plays on. */
  readonly noteColor: string | undefined;
};

/** One line of the code, colored, and lit while what it plays sounds. */
export const CodeLine: FC<CodeLineProps> = memo(({ text, light, noteColor }) => {
  const tokens = useMemo(() => tokenizeLine(text), [text]);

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
});
CodeLine.displayName = 'CodeLine';

const styles = StyleSheet.create({
  line: {
    minHeight: CODE_LINE_HEIGHT,
    justifyContent: 'center',
  },
  hitLine: {
    backgroundColor: CODE_COLORS.hitLine,
  },
  code: {
    ...typography.footnote,
    fontFamily: CODE_FONT,
    color: CODE_COLORS.text,
  },
  stepOn: {
    color: CODE_COLORS.onStepOn,
    backgroundColor: CODE_COLORS.stepOn,
  },
  stepAt: {
    color: CODE_COLORS.text,
    backgroundColor: CODE_COLORS.stepAt,
  },
  noteMark: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: NOTE_MARK_WIDTH,
  },
});
