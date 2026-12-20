import { memo, useCallback, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ColorValue } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import type { Channel } from '@/domain/song/types';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { PAN_CONTROL, VOLUME_CONTROL } from '@/features/studio/channel/channelControls';
import { SettingSlider } from '@/features/studio/channel/SettingSlider';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import type { ChannelSettingChange } from '@/features/studio/useChannelEdits';
import { MUTE_COLOR, SOLO_COLOR } from '@/theme/soundColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';

import { LevelMeter } from './LevelMeter';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const STRIPE_WIDTH = 3;
/** A lit button's outline, so on and off differ by more than a shade of gray in light mode. */
const LIT_OUTLINE_WIDTH = 2;

export type MixerRowActions = {
  readonly levelOf: (channelId: ChannelId) => number;
  readonly onToggleMute: (channelId: ChannelId) => void;
  readonly onToggleSolo: (channelId: ChannelId) => void;
  readonly onOpenSettings: (channelId: ChannelId) => void;
  readonly onSetting: (change: ChannelSettingChange, gesture: number) => void;
};

type MixerRowProps = MixerRowActions & {
  readonly channel: Channel;
  readonly isPlaying: boolean;
};

/**
 * A channel's strip of the mixer, as the web studio's: its name, which opens its settings, mute
 * and solo, its level, and its volume and pan.
 */
export const MixerRow: FC<MixerRowProps> = memo(
  ({ channel, isPlaying, levelOf, onToggleMute, onToggleSolo, onOpenSettings, onSetting }) => {
    const styles = useStyles();
    const theme = useTheme();
    const ripples = useRipples();
    const { locale } = useLanguage();
    const words = useMessages(STUDIO_MESSAGES).mixer;
    const { id, sound, mixer } = channel;
    const color = soundColorIn(theme, sound);
    const label = soundLabelIn(sound, locale);
    const readLevel = useCallback(() => levelOf(id), [levelOf, id]);

    return (
      <View style={[styles.row, { borderLeftColor: color }]}>
        <View style={styles.heading}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${id}, ${label}`}
            accessibilityHint={words.opensSettings}
            android_ripple={ripples.over}
            onPress={() => onOpenSettings(id)}
            style={({ pressed }) => [styles.name, IS_IOS && pressed && styles.pressed]}
          >
            <Text
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
              numberOfLines={1}
              style={styles.id}
            >
              {id}
            </Text>
            <Text
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
              numberOfLines={1}
              style={styles.sound}
            >
              {label}
            </Text>
          </Pressable>
          <ToggleButton
            label="M"
            spoken={words.mute(id)}
            isOn={mixer.isMuted}
            onColor={MUTE_COLOR}
            onPress={() => onToggleMute(id)}
          />
          <ToggleButton
            label="S"
            spoken={words.solo(id)}
            isOn={mixer.isSoloed}
            onColor={SOLO_COLOR}
            onPress={() => onToggleSolo(id)}
          />
        </View>
        <LevelMeter readLevel={readLevel} isActive={isPlaying} color={color} />
        <SettingSlider
          channelId={id}
          control={VOLUME_CONTROL}
          value={mixer.volume}
          color={color}
          isNamed
          onSetting={onSetting}
        />
        <SettingSlider
          channelId={id}
          control={PAN_CONTROL}
          value={mixer.pan}
          color={color}
          isNamed
          onSetting={onSetting}
        />
      </View>
    );
  },
);
MixerRow.displayName = 'MixerRow';

type ToggleButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly isOn: boolean;
  readonly onColor: ColorValue;
  readonly onPress: () => void;
};

/** The mixer's M and S buttons, lit while on. */
const ToggleButton: FC<ToggleButtonProps> = ({ label, spoken, isOn, onColor, onPress }) => {
  const styles = useStyles();
  const ripples = useRipples();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={spoken}
      accessibilityState={{ checked: isOn }}
      android_ripple={ripples.over}
      onPress={onPress}
      style={({ pressed }) => [
        styles.toggle,
        isOn && [styles.lit, { backgroundColor: onColor }],
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.toggleLabel, isOn && styles.toggleLabelOn]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    row: {
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
      borderLeftWidth: STRIPE_WIDTH,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    name: {
      flex: 1,
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    id: {
      ...typography.subhead,
      color: colors.label,
    },
    sound: {
      ...typography.footnote,
      color: colors.tertiaryLabel,
    },
    toggle: {
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      ...surfaces.button,
    },
    lit: {
      borderStyle: 'solid',
      borderWidth: LIT_OUTLINE_WIDTH,
      borderColor: colors.onSound,
    },
    toggleLabel: {
      ...typography.subhead,
      color: colors.label,
    },
    toggleLabelOn: {
      color: colors.onSound,
    },
  }),
);
