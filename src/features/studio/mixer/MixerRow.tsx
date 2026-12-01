import { memo, useCallback, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ColorValue } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { soundLabel } from '@/domain/sounds/catalog';
import type { Channel } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { MUTE_COLOR, ON_SOUND_COLOR, SOLO_COLOR, soundColor } from '@/theme/soundColors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

import { PAN_CONTROL, VOLUME_CONTROL } from '../channel/channelControls';
import { SettingSlider } from '../channel/SettingSlider';
import type { ChannelSettingChange } from '../useChannelEdits';
import { LevelMeter } from './LevelMeter';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const STRIPE_WIDTH = 3;
/** A lit button's outline, so on and off differ by more than a shade of gray in light mode. */
const LIT_OUTLINE_WIDTH = 2;
const RIPPLE = { color: colors.ripple, foreground: true } as const;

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
    const { id, sound, mixer } = channel;
    const color = soundColor(sound);
    const label = soundLabel(sound);
    const readLevel = useCallback(() => levelOf(id), [levelOf, id]);

    return (
      <View style={[styles.row, { borderLeftColor: color }]}>
        <View style={styles.heading}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${id}, ${label}`}
            accessibilityHint="Opens its settings"
            android_ripple={RIPPLE}
            onPress={() => onOpenSettings(id)}
            style={({ pressed }) => [styles.name, IS_IOS && pressed && styles.pressed]}
          >
            <Text numberOfLines={1} style={styles.id}>
              {id}
            </Text>
            <Text numberOfLines={1} style={styles.sound}>
              {label}
            </Text>
          </Pressable>
          <ToggleButton
            label="M"
            spoken={`Mute ${id}`}
            isOn={mixer.isMuted}
            onColor={MUTE_COLOR}
            onPress={() => onToggleMute(id)}
          />
          <ToggleButton
            label="S"
            spoken={`Solo ${id}`}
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
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={spoken}
      accessibilityState={{ checked: isOn }}
      android_ripple={RIPPLE}
      onPress={onPress}
      style={({ pressed }) => [
        styles.toggle,
        isOn && [styles.lit, { backgroundColor: onColor }],
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.toggleLabel, isOn && styles.toggleLabelOn]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    borderLeftWidth: STRIPE_WIDTH,
    backgroundColor: colors.row,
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
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
  sound: {
    ...typography.footnote,
    color: colors.secondaryLabel,
  },
  toggle: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tab,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  lit: {
    borderWidth: LIT_OUTLINE_WIDTH,
    borderColor: ON_SOUND_COLOR,
  },
  toggleLabel: {
    ...typography.subhead,
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
  toggleLabelOn: {
    color: ON_SOUND_COLOR,
  },
});
