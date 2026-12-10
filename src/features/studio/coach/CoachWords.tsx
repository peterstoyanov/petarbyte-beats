import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spansOf, type CoachText } from '@/domain/coach/coachText';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type CoachWordsProps = {
  readonly text: CoachText;
};

/** The coach's words: paragraphs with bold terms and code in them, and blocks of code. */
export const CoachWords: FC<CoachWordsProps> = memo(({ text }) => {
  const styles = useStyles();
  return (
    <View style={styles.words}>
      {text.map((paragraph, index) =>
        typeof paragraph === 'string' ? (
          // An answer never changes once said, so a paragraph's place is its identity.
          <Paragraph key={index} paragraph={paragraph} />
        ) : (
          <Text key={index} selectable style={styles.codeBlock}>
            {paragraph.code}
          </Text>
        ),
      )}
    </View>
  );
});
CoachWords.displayName = 'CoachWords';

const Paragraph: FC<{ readonly paragraph: string }> = ({ paragraph }) => {
  const styles = useStyles();
  return (
    <Text selectable style={styles.paragraph}>
      {spansOf(paragraph).map((span, index) => (
        <Text key={index} style={span.style === 'plain' ? undefined : styles[span.style]}>
          {span.text}
        </Text>
      ))}
    </Text>
  );
};

const useStyles = themedStyles(({ colors, typography, emphasis, radius, codeFont }: Theme) =>
  StyleSheet.create({
    words: {
      gap: spacing.sm,
    },
    paragraph: {
      ...typography.callout,
      color: colors.label,
    },
    bold: emphasis,
    code: {
      fontFamily: codeFont,
    },
    codeBlock: {
      ...typography.footnote,
      fontFamily: codeFont,
      padding: spacing.sm,
      borderRadius: radius.tab,
      borderCurve: 'continuous',
      overflow: 'hidden',
      color: colors.codeText,
      backgroundColor: colors.codeBackground,
    },
  }),
);
