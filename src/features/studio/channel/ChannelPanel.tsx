import { memo, useState, type FC } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { channelSettingValue } from '@/domain/editing/channelSettingsEdits';
import { createChannel } from '@/domain/song/channels';
import type { ChannelId } from '@/domain/song/ids';
import type { Channel } from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import type { YourSound } from '@/domain/sounds/yourSound';
import { yourSoundLabel } from '@/domain/sounds/yourSoundName';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { PanelSection } from '@/features/studio/PanelSection';
import { RenameDialog, type RenameRefusal } from '@/features/studio/patterns/RenameDialog';
import type { ChannelSettingChange } from '@/features/studio/useChannelEdits';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { channelControls } from './channelControls';
import { CHANNEL_MESSAGES } from './channelMessages';
import { SettingSlider } from './SettingSlider';
import { SoundPicker } from './SoundPicker';

export type ChannelPanelActions = {
  readonly onRename: (channelId: ChannelId, text: string) => RenameRefusal | undefined;
  readonly onChangeSound: (channelId: ChannelId, sound: SoundId) => void;
  readonly onSetting: (change: ChannelSettingChange, gesture: number) => void;
  /** Makes the channel play a sound of your own. */
  readonly onPlayYourSound: (channelId: ChannelId, sound: YourSound) => void;
  readonly onHear: (channel: Channel) => void;
  /** Plays a sound of your own once, before it is picked. */
  readonly onHearYourSound: (sound: YourSound) => void;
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
    const { locale } = useLanguage();
    const { panel } = useMessages(CHANNEL_MESSAGES);
    const [dialog, setDialog] = useState<Dialog>(undefined);
    const { id, sound, kind, recording } = channel;
    const color = soundColorIn(theme, sound);

    return (
      <Modal
        supportedOrientations={EVERY_ORIENTATION}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={actions.onClose}
      >
        {/* A modal is a root of its own, where gestures need their own root to work on Android. */}
        <GestureHandlerRootView style={styles.sheet}>
          <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
            <View style={styles.header}>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.title}>
                  {id}
                </Text>
                <Text style={styles.subtitle}>
                  {recording === undefined
                    ? soundLabelIn(sound, locale)
                    : yourSoundLabel(recording)}
                </Text>
              </View>
              <Button label={panel.done} onPress={actions.onClose} />
            </View>
            <ScrollView
              contentInsetAdjustmentBehavior="automatic"
              contentContainerStyle={styles.content}
            >
              <View style={styles.buttons}>
                <Button label={panel.rename} onPress={() => setDialog('rename')} />
                <Button
                  label={panel.sound}
                  spoken={panel.changeSound(id)}
                  onPress={() => setDialog('sound')}
                />
                <Button
                  label={panel.hear}
                  spoken={panel.hearChannel(id)}
                  onPress={() => actions.onHear(channel)}
                />
                <Button
                  label={panel.barToAll}
                  spoken={panel.barToAllSpoken(id)}
                  isDisabled={!hasSeveralBars}
                  onPress={() => actions.onCopyFirstBar(id)}
                />
                <Button label={panel.delete} isDestructive onPress={() => actions.onDelete(id)} />
              </View>
              <PanelSection title={panel.settings}>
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
            fieldLabel={panel.channelName}
            onRename={(text) => actions.onRename(id, text)}
            onClose={() => setDialog(undefined)}
          />
        )}
        {dialog === 'sound' && (
          <SoundPicker
            title={panel.soundOf(id)}
            choice={kind}
            {...(recording === undefined ? { selected: sound } : {})}
            onPick={(picked) => {
              actions.onChangeSound(id, picked);
              setDialog(undefined);
            }}
            onHear={(picked) => actions.onHear(createChannel(id, picked))}
            yours={{
              ...(recording === undefined ? {} : { selected: recording }),
              onPick: (picked) => {
                actions.onPlayYourSound(id, picked);
                setDialog(undefined);
              },
              onHear: actions.onHearYourSound,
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
