import { memo, type FC } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { CodeToken, TokenKind } from '@/domain/csharp/codeTokens';
import { TOKEN_COLORS } from '@/theme/codeColors';

type TokenTextProps = {
  readonly tokens: readonly CodeToken[];
};

/** Pieces of a line of code, each in its token's color, to go inside a Text. */
export const TokenText: FC<TokenTextProps> = memo(({ tokens }) => {
  return tokens.map((token, index) => (
    <Text key={index} style={TOKEN_STYLES[token.kind]}>
      {token.text}
    </Text>
  ));
});
TokenText.displayName = 'TokenText';

/** A style for each kind of token, made once. */
export const TOKEN_STYLES = StyleSheet.create({
  comment: { color: TOKEN_COLORS.comment },
  string: { color: TOKEN_COLORS.string },
  number: { color: TOKEN_COLORS.number },
  keyword: { color: TOKEN_COLORS.keyword },
  type: { color: TOKEN_COLORS.type },
  function: { color: TOKEN_COLORS.function },
  plain: { color: TOKEN_COLORS.plain },
} satisfies Record<TokenKind, { color: string }>);
