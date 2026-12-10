import { memo, type FC } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { CodeToken, TokenKind } from '@/domain/csharp/codeTokens';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type TokenTextProps = {
  readonly tokens: readonly CodeToken[];
};

/** Pieces of a line of code, each in its token's color, to go inside a Text. */
export const TokenText: FC<TokenTextProps> = memo(({ tokens }) => {
  const tokenStyles = useTokenStyles();
  return tokens.map((token, index) => (
    <Text key={index} style={tokenStyles[token.kind]}>
      {token.text}
    </Text>
  ));
});
TokenText.displayName = 'TokenText';

/** A style for each kind of token in the theme's colors, made once for each theme. */
export const useTokenStyles = themedStyles(({ tokenColors }: Theme) =>
  StyleSheet.create({
    comment: { color: tokenColors.comment },
    string: { color: tokenColors.string },
    number: { color: tokenColors.number },
    keyword: { color: tokenColors.keyword },
    type: { color: tokenColors.type },
    function: { color: tokenColors.function },
    plain: { color: tokenColors.plain },
  } satisfies Record<TokenKind, { color: string }>),
);
