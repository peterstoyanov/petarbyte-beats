import type { FC } from 'react';
import { StyleSheet, Text } from 'react-native';

import { orList } from '@/domain/i18n/locales';
import { CODE_LANGUAGE_LABELS } from '@/domain/languages/codeLanguages';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Rise, RISE_STAGGER_MS } from '@/ui/Rise';

import { BeatAsCode } from './BeatAsCode';
import { OVERTURE_BEAT } from './overtureBeat';
import { FRAME_PARTS, StartFrame } from './StartFrame';
import { START_MESSAGES } from './startMessages';

type OvertureProps = {
  readonly onBegin: () => void;
};

/**
 * What the app shows the first time it opens, before it asks anything: the idea in one line, a
 * beat that is code, playing, and one way on. It makes no sound, since nothing should play before
 * it is asked to.
 */
export const Overture: FC<OvertureProps> = ({ onBegin }) => {
  const styles = useStyles();
  const { locale } = useLanguage();
  const words = useMessages(START_MESSAGES).overture;
  return (
    <StartFrame headline={words.headline} lead={words.lead(orList(locale, CODE_LANGUAGE_LABELS))}>
      <Rise order={FRAME_PARTS}>
        <BeatAsCode beat={OVERTURE_BEAT} startsAtMs={FRAME_PARTS * RISE_STAGGER_MS} />
      </Rise>
      <Rise order={FRAME_PARTS + 1} style={styles.begin}>
        <Text style={styles.promise}>{words.promise}</Text>
        <Button label={words.begin} isProminent onPress={onBegin} />
      </Rise>
    </StartFrame>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    begin: {
      gap: spacing.md,
    },
    promise: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      textAlign: 'center',
      color: colors.secondaryLabel,
    },
  }),
);
