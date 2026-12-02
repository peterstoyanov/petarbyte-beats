import { memo, useState, type FC } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ChannelId } from '@/domain/song/ids';
import { soundLabel, type SoundId } from '@/domain/sounds/catalog';
import type { Channel } from '@/domain/song/types';
import { channelSettingValue } from '@/domain/editing/channelSettingsEdits';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { soundColorIn } from '@/theme/theme';

import type { ChannelSettingChange } from '../useChannelEdits';
import { PanelButton } from '../PanelButton';
import { PanelSection } from '../PanelSection';
import { RenameDialog, type RenameRefusal } from '../patterns/RenameDialog';
import { channelControls } from './channelControls';
import { SoundPicker } from './SoundPicker';
import { SettingSlider } from './SettingSlider';

export type ChannelPanelActions = {
  readonly onRename: (channelId: ChannelId, text: string) => RenameRefusal | undefined;
  readonly onChangeSound: (channelId: ChannelId, sound: SoundId) => void;
  readonly onSetting: (change: ChannelSettingChange, gesture: number) => void;
  readonly onHear: (channel: Channel) => void;
  readonly onDelete: (channelId: ChannelId) => void;
  /** Copies the channel's bar 1 into every bar of the pattern on screen. */
  readonly onCopyFirstBar: (channelId: ChannelId) => void;
  readonly onClose: () => void;
};

type ChannelPanelProps = ChannelPanelActions & {
  readonly channel: Channel;
  /** Whether the pattern on screen has more than one bar, for bar 1 to go into. */
  readonly hasSeveralBars: boolean;
};

/** The dialog open over the panel: none, the rename or the sound browser. */
type Dialog = 'rename' | 'sound' | undefined;

/**
 * A channel's settings, as the web studio's channel panel: its name, its sound, a button to hear
 * it, one to delete it, and its mixer and sound settings.
 */
export const ChannelPanel: FC<ChannelPanelProps> = memo(
  ({ channel, hasSeveralBars, ...actions }) => {
    const styles = useStyles();
    const theme = useTheme();
    const [dialog, setDialog] = useState<Dialog>(undefined);
    const { id, sound, kind } = channel;
    const color = soundColorIn(theme, sound);

    return (
      <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={actions.onClose}>
        {/* A modal is a root of its own, where gestures need their own root to work on Android. */}
        <GestureHandlerRootView style={styles.sheet}>
          <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
            <View style={styles.header}>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.title}>
                  {id}
                </Text>
                <Text style={styles.subtitle}>{soundLabel(sound)}</Text>
              </View>
              <PanelButton label="Done" onPress={actions.onClose} />
            </View>
            <ScrollView
              contentInsetAdjustmentBehavior="automatic"
              contentContainerStyle={styles.content}
            >
              <View style={styles.buttons}>
                <PanelButton label="Rename" onPress={() => setDialog('rename')} />
                <PanelButton
                  label="Sound"
                  spoken={`Change the sound of ${id}`}
                  onPress={() => setDialog('sound')}
                />
                <PanelButton
                  label="Hear"
                  spoken={`Hear ${id}`}
                  onPress={() => actions.onHear(channel)}
                />
                <PanelButton
                  label="Bar 1 to all"
                  spoken={`Copy bar 1 of ${id} into every bar`}
                  isDisabled={!hasSeveralBars}
                  onPress={() => actions.onCopyFirstBar(id)}
                />
                <PanelButton label="Delete" isDestructive onPress={() => actions.onDelete(id)} />
              </View>
              <PanelSection title="Settings">
                <View style={styles.sliders}>
                  {channelControls(channel).map((control) => (
                    <SettingSlider
                      key={control.label}
                      channelId={id}
                      control={control}
                      value={channelSettingValue(channel, control.setting) ?? control.defaultValue}
                      color={color}
                      onSetting={actions.onSetting}
                    />
                  ))}
                </View>
              </PanelSection>
            </ScrollView>
          </SafeAreaView>
        </GestureHandlerRootView>

        {dialog === 'rename' && (
          <RenameDialog
            current={id}
            fieldLabel="Channel name"
            onRename={(text) => actions.onRename(id, text)}
            onClose={() => setDialog(undefined)}
          />
        )}
        {dialog === 'sound' && (
          <SoundPicker
            title={`Sound of ${id}`}
            choice={kind}
            selected={sound}
            onPick={(picked) => {
              actions.onChangeSound(id, picked);
              setDialog(undefined);
            }}
            onClose={() => setDialog(undefined)}
          />
        )}
      </Modal>
    );
  },
);
ChannelPanel.displayName = 'ChannelPanel';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.lg,
    },
    heading: {
      gap: spacing.xs,
    },
    title: {
      ...typography.body,
      color: colors.label,
    },
    subtitle: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    content: {
      gap: spacing.xl,
      paddingBottom: spacing.xxl,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    sliders: {
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
    },
  }),
);
