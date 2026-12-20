import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { PanelSection } from '@/features/studio/PanelSection';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { SHARE_MESSAGES } from './shareMessages';
import type { Export } from './useExport';

type ShareSectionProps = {
  readonly exporting: Export;
};

/** Taking the beat out of the app, as the web studio's Share, Copy, MIDI and WAV buttons. */
export const ShareSection: FC<ShareSectionProps> = memo(({ exporting }) => {
  const styles = useStyles();
  const words = useMessages(SHARE_MESSAGES);
  return (
    <PanelSection title={words.title}>
      <Text style={styles.hint}>{words.about}</Text>
      <View style={styles.buttons}>
        <Button label={words.copyLink} spoken={words.copyLinkSpoken} onPress={exporting.copyLink} />
        <Button label={words.copyCode} spoken={words.copyCodeSpoken} onPress={exporting.copyCode} />
        <Button label="MIDI" spoken={words.midiSpoken} onPress={exporting.shareMidi} />
        <Button
          label={exporting.isRendering ? words.rendering : 'WAV'}
          spoken={exporting.isRendering ? words.renderingSpoken : words.wavSpoken}
          isDisabled={exporting.isRendering}
          onPress={exporting.shareWav}
        />
      </View>
    </PanelSection>
  );
});
ShareSection.displayName = 'ShareSection';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    hint: {
      ...typography.footnote,
      paddingHorizontal: spacing.lg,
      color: colors.secondaryLabel,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
  }),
);
