import { memo, type FC } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
} from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import type { Channel } from '@/domain/song/types';
import { soundLabel } from '@/domain/sounds/catalog';
import { SOLO_COLOR } from '@/theme/soundColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';

import { ROW_HEIGHT } from './rackLayout';

const LIGHT_SIZE = 12;
const SOLO_RING_WIDTH = 2;
const NAME_STRIPE_WIDTH = 3;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const LIGHT_ACTIONS = [{ name: 'activate' }, { name: 'longpress', label: 'Solo' }] as const;
const NAME_ACTIONS = [{ name: 'activate' }, { name: 'longpress', label: 'Settings' }] as const;

type ChannelLabelProps = {
  readonly channel: Channel;
  /** Whether its line of code is the one shown under the beat. */
  readonly isFocused?: boolean;
  readonly onToggleMute: (channelId: ChannelId) => void;
  readonly onToggleSolo: (channelId: ChannelId) => void;
  /** A tap on the name plays a drum once, as in the web studio. */
  readonly onTapName: (channel: Channel) => void;
  /** A long press on the name opens the channel's settings. */
  readonly onOpenSettings: (channelId: ChannelId) => void;
};

/**
 * The head of a channel's steps: its light, lit while it can be heard (tap to mute, long press to
 * solo), and its name with the sound it plays (long press for its settings).
 */
export const ChannelLabel: FC<ChannelLabelProps> = memo(
  ({ channel, isFocused = false, onToggleMute, onToggleSolo, onTapName, onOpenSettings }) => {
    const styles = useStyles();
    const theme = useTheme();
    const ripples = useRipples();
    const { id, mixer, sound } = channel;
    const color = soundColorIn(theme, sound);
    const onLightAction = (event: AccessibilityActionEvent) =>
      event.nativeEvent.actionName === 'longpress' ? onToggleSolo(id) : onToggleMute(id);
    const onNameAction = (event: AccessibilityActionEvent) =>
      event.nativeEvent.actionName === 'longpress' ? onOpenSettings(id) : onTapName(channel);

    return (
      <View style={styles.label}>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={`Mute ${id}`}
          accessibilityState={{ checked: mixer.isMuted }}
          accessibilityValue={mixer.isSoloed ? { text: 'soloed' } : undefined}
          accessibilityActions={LIGHT_ACTIONS}
          onAccessibilityAction={onLightAction}
          onPress={() => onToggleMute(id)}
          onLongPress={() => onToggleSolo(id)}
          style={styles.lightTarget}
        >
          <View
            style={[
              styles.light,
              !mixer.isMuted && styles.lightOn,
              mixer.isSoloed && styles.soloed,
            ]}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${id}, ${soundLabel(sound)}`}
          accessibilityActions={NAME_ACTIONS}
          onAccessibilityAction={onNameAction}
          android_ripple={ripples.over}
          onPress={() => onTapName(channel)}
          onLongPress={() => onOpenSettings(id)}
          style={({ pressed }) => [
            styles.name,
            isFocused && styles.focused,
            { borderLeftColor: color },
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} numberOfLines={1} style={styles.id}>
            {id}
          </Text>
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            numberOfLines={1}
            style={styles.sound}
          >
            {soundLabel(sound)}
          </Text>
        </Pressable>
      </View>
    );
  },
);
ChannelLabel.displayName = 'ChannelLabel';

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    label: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
    },
    lightTarget: {
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
    },
    light: {
      width: LIGHT_SIZE,
      height: LIGHT_SIZE,
      borderRadius: LIGHT_SIZE / 2,
      backgroundColor: colors.track,
    },
    // Lit in the accent and glowing while the channel can be heard, as the web studio's light.
    lightOn: {
      backgroundColor: colors.accent,
      ...surfaces.glow,
    },
    soloed: {
      outlineColor: SOLO_COLOR,
      outlineWidth: SOLO_RING_WIDTH,
      outlineOffset: 1,
      outlineStyle: 'solid',
    },
    name: {
      flex: 1,
      height: ROW_HEIGHT - spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.sm,
      borderWidth: 1,
      borderColor: colors.separator,
      borderRadius: radius.tab,
      borderLeftWidth: NAME_STRIPE_WIDTH,
      backgroundColor: colors.row,
    },
    focused: {
      borderColor: colors.accent,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    id: {
      ...typography.footnote,
      fontWeight: '600',
      color: colors.label,
    },
    sound: {
      flexShrink: 1,
      ...typography.caption,
      color: colors.tertiaryLabel,
    },
  }),
);
