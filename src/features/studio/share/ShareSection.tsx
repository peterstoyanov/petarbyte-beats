import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PanelSection } from '@/features/studio/PanelSection';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import type { Export } from './useExport';

type ShareSectionProps = {
  readonly exporting: Export;
};

/** Taking the beat out of the app, as the web studio's Share, Copy, MIDI and WAV buttons. */
export const ShareSection: FC<ShareSectionProps> = memo(({ exporting }) => {
  const styles = useStyles();
  return (
    <PanelSection title="Share">
      <Text style={styles.hint}>
        A link opens the beat in the web studio; MIDI opens in any DAW, WAV in any player.
      </Text>
      <View style={styles.buttons}>
        <Button label="Copy link" spoken="Copy a link to the beat" onPress={exporting.copyLink} />
        <Button label="Copy code" spoken="Copy the code" onPress={exporting.copyCode} />
        <Button label="MIDI" spoken="Share as MIDI" onPress={exporting.shareMidi} />
        <Button
          label={exporting.isRendering ? 'Rendering…' : 'WAV'}
          spoken={exporting.isRendering ? 'Rendering the WAV' : 'Share as WAV'}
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
