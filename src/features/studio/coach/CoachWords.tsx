import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spansOf, type CoachText } from '@/domain/coach/coachText';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { fromCSharp } from '@/domain/languages/translateCode';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type CoachWordsProps = {
  readonly text: CoachText;
};

/**
 * The coach's words: paragraphs with bold terms and code in them, and blocks of code. The coach
 * writes its code in C#; it is shown in the language the person reads the code in.
 */
export const CoachWords: FC<CoachWordsProps> = memo(({ text }) => {
  const styles = useStyles();
  const { language } = useOnboarding();
  return (
    <View style={styles.words}>
      {text.map((paragraph, index) =>
        typeof paragraph === 'string' ? (
          // An answer never changes once said, so a paragraph's place is its identity.
          <Paragraph key={index} paragraph={paragraph} language={language} />
        ) : (
          <Text key={index} selectable style={styles.codeBlock}>
            {fromCSharp(paragraph.code, language)}
          </Text>
        ),
      )}
    </View>
  );
});
CoachWords.displayName = 'CoachWords';

type ParagraphProps = {
  readonly paragraph: string;
  readonly language: CodeLanguage;
};

const Paragraph: FC<ParagraphProps> = ({ paragraph, language }) => {
  const styles = useStyles();
  return (
    <Text selectable style={styles.paragraph}>
      {spansOf(paragraph).map((span, index) => (
        <Text key={index} style={span.style === 'plain' ? undefined : styles[span.style]}>
          {span.style === 'code' ? fromCSharp(span.text, language) : span.text}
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
