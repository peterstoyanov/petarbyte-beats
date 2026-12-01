import { memo, type FC } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { tokenizeLine, type TokenKind } from '@/domain/csharp/codeTokens';
import { CODE_COLORS, NOTE_LINE_OPACITY, TOKEN_COLORS } from '@/theme/codeColors';
import { radius } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import type { LineLight } from './lineLight';

/** Every line is this tall, so lines line up with their numbers and never jump as they light. */
export const CODE_LINE_HEIGHT = 20;
const NOTE_MARK_WIDTH = 3;
export const CODE_FONT = Platform.select({ ios: 'Menlo', default: 'monospace' });

type CodeLineProps = {
  readonly text: string;
  readonly light: LineLight | undefined;
  /** The color of the channel a lit note line plays on. */
  readonly noteColor: string | undefined;
};

/** One line of the code, colored, and lit while what it plays sounds. */
export const CodeLine: FC<CodeLineProps> = memo(({ text, light, noteColor }) => {
  if (light?.kind === 'step') {
    return (
      <View style={[styles.line, light.isHit && styles.hitLine]}>
        <Text style={styles.code}>
          <Tokens text={text.slice(0, light.column)} />
          <Text style={light.isHit ? styles.stepOn : styles.stepAt}>
            {text.charAt(light.column)}
          </Text>
          <Tokens text={text.slice(light.column + 1)} />
        </Text>
      </View>
    );
  }
  if (light?.kind === 'note' && noteColor !== undefined) {
    return (
      <View style={styles.line}>
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: noteColor,
              opacity: light.isStart ? NOTE_LINE_OPACITY.start : NOTE_LINE_OPACITY.sounding,
            },
          ]}
        />
        {light.isStart && <View style={[styles.noteMark, { backgroundColor: noteColor }]} />}
        <Text style={styles.code}>
          <Tokens text={text} />
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.line}>
      <Text style={styles.code}>
        <Tokens text={text} />
      </Text>
    </View>
  );
});
CodeLine.displayName = 'CodeLine';

type TokensProps = {
  readonly text: string;
};

/** A piece of a line, each token in its color. */
export const Tokens: FC<TokensProps> = ({ text }) => {
  return tokenizeLine(text).map((token, index) => (
    <Text key={index} style={TOKEN_STYLES[token.kind]}>
      {token.text}
    </Text>
  ));
};

/** A style for each kind of token, made once. */
const TOKEN_STYLES = StyleSheet.create({
  comment: { color: TOKEN_COLORS.comment },
  string: { color: TOKEN_COLORS.string },
  number: { color: TOKEN_COLORS.number },
  keyword: { color: TOKEN_COLORS.keyword },
  type: { color: TOKEN_COLORS.type },
  function: { color: TOKEN_COLORS.function },
  plain: { color: TOKEN_COLORS.plain },
} satisfies Record<TokenKind, { color: string }>);

const styles = StyleSheet.create({
  line: {
    height: CODE_LINE_HEIGHT,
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
    borderRadius: radius.note,
  },
  stepAt: {
    color: CODE_COLORS.text,
    backgroundColor: CODE_COLORS.stepAt,
    borderRadius: radius.note,
  },
  noteMark: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: NOTE_MARK_WIDTH,
  },
});
