import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spansOf, type CoachText, type SpanStyle } from '@/domain/coach/coachText';
import { CODE_COLORS } from '@/theme/codeColors';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

import { CODE_FONT } from '../code/codeText';

type CoachWordsProps = {
  readonly text: CoachText;
};

/** The coach's words: paragraphs with bold terms and code in them, and blocks of code. */
export const CoachWords: FC<CoachWordsProps> = memo(({ text }) => {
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
  return (
    <Text selectable style={styles.paragraph}>
      {spansOf(paragraph).map((span, index) => (
        <Text key={index} style={SPAN_STYLES[span.style]}>
          {span.text}
        </Text>
      ))}
    </Text>
  );
};

const styles = StyleSheet.create({
  words: {
    gap: spacing.sm,
  },
  paragraph: {
    ...typography.callout,
    color: colors.label,
  },
  bold: {
    fontWeight: fontWeight.semibold,
  },
  code: {
    fontFamily: CODE_FONT,
  },
  codeBlock: {
    ...typography.footnote,
    fontFamily: CODE_FONT,
    padding: spacing.sm,
    borderRadius: radius.tab,
    borderCurve: 'continuous',
    overflow: 'hidden',
    color: CODE_COLORS.text,
    backgroundColor: CODE_COLORS.background,
  },
});

const SPAN_STYLES = {
  plain: undefined,
  bold: styles.bold,
  code: styles.code,
} as const satisfies Record<SpanStyle, object | undefined>;
