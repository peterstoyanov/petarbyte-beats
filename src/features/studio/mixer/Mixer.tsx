import { memo, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { MasterSetting } from '@/domain/editing/channelSettingsEdits';
import type { Song } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { PanelSection } from '@/features/studio/PanelSection';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { MasterStrip } from './MasterStrip';
import { MixerRow, type MixerRowActions } from './MixerRow';

type MixerProps = MixerRowActions & {
  readonly song: Song;
  readonly isPlaying: boolean;
  readonly masterLevel: () => number;
  readonly onMasterValue: (setting: MasterSetting, value: number, gesture: number) => void;
};

/**
 * The mixer, as the web studio's: a strip for each channel and the master. A channel's name opens
 * all its settings.
 */
export const Mixer: FC<MixerProps> = memo(
  ({ song, isPlaying, masterLevel, onMasterValue, ...actions }) => {
    const styles = useStyles();
    const { mixer } = useMessages(STUDIO_MESSAGES);
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.mixer}>
        <PanelSection title={mixer.channels}>
          <View style={styles.rows}>
            {song.channels.length === 0 && <Text style={styles.hint}>{mixer.none}</Text>}
            {song.channels.map((channel) => (
              <MixerRow key={channel.id} channel={channel} isPlaying={isPlaying} {...actions} />
            ))}
          </View>
        </PanelSection>
        <PanelSection title={mixer.master}>
          <View style={styles.rows}>
            <MasterStrip
              master={song.master}
              isPlaying={isPlaying}
              masterLevel={masterLevel}
              onMasterValue={onMasterValue}
            />
          </View>
        </PanelSection>
      </ScrollView>
    );
  },
);
Mixer.displayName = 'Mixer';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    mixer: {
      gap: spacing.xl,
      paddingVertical: spacing.lg,
    },
    rows: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    hint: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
  }),
);
