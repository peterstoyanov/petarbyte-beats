import { memo, useMemo, type FC } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { tokenizeLine } from '@/domain/csharp/codeTokens';
import type { SongCode } from '@/domain/csharp/parseSongCode';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { channelLineIndex } from './channelLine';
import { CODE_MESSAGES } from './codeMessages';
import { CODE_MAX_FONT_SCALE } from './codeText';
import { TokenText } from './TokenText';

const CODE_FONT_SIZE = 13;
/** A run of spaces: no string in the code has one, so only the room for lining up is taken. */
const LINED_UP_SPACES = / {2,}/g;

type CodeStripProps = {
  readonly code: SongCode;
  readonly language: CodeLanguage;
  readonly channel: ChannelId;
  readonly pattern: PatternName;
  readonly onOpen: () => void;
};

/**
 * A channel's line of code under the beat, changing as its steps are tapped, so every beat is seen
 * to be code without leaving the grid. A tap opens the whole code.
 */
export const CodeStrip: FC<CodeStripProps> = memo(
  ({ code, language, channel, pattern, onOpen }) => {
    const styles = useStyles();
    const words = useMessages(CODE_MESSAGES);
    const line = useMemo(() => {
      const index = channelLineIndex(code.lines, channel, pattern);
      const text = index === undefined ? undefined : code.text.split('\n')[index];
      // The code lines its steps up with spaces; one line alone has nothing to line up with.
      return text?.trim().replace(LINED_UP_SPACES, ' ');
    }, [code, channel, pattern]);
    const tokens = useMemo(
      () => (line === undefined ? [] : tokenizeLine(line, language)),
      [line, language],
    );
    if (line === undefined) return null;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={words.inCode(channel, line)}
        accessibilityHint={words.opensCode}
        onPress={onOpen}
        style={styles.strip}
      >
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.caption}>
          {words.tapToOpen(channel)}
        </Text>
        <Text
          maxFontSizeMultiplier={CODE_MAX_FONT_SCALE}
          numberOfLines={1}
          ellipsizeMode="tail"
          style={styles.code}
        >
          <TokenText tokens={tokens} />
        </Text>
      </Pressable>
    );
  },
);
CodeStrip.displayName = 'CodeStrip';

const useStyles = themedStyles(({ colors, typography, codeFont }: Theme) =>
  StyleSheet.create({
    strip: {
      gap: 2,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      backgroundColor: colors.codeBackground,
    },
    caption: {
      ...typography.caption,
      color: colors.secondaryLabel,
    },
    code: {
      fontFamily: codeFont,
      fontSize: CODE_FONT_SIZE,
      color: colors.codeText,
    },
  }),
);
