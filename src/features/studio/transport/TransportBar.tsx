import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { feelPress, feelTick } from '@/platform/haptics';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/ui/Icon';

import { TRANSPORT_MESSAGES } from './transportMessages';

const PLAY_SIZE = 64;
const PLAY_ICON_SIZE = 30;
const ROUND_SIZE = 48;
const TEMPO_WIDTH = 64;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** The web studio's Stop: a pink gradient with a pink glow. */
const STOP_GRADIENT = 'linear-gradient(135deg, #fb7185, #f472b6)';
const STOP_GLOW = '0 0 14px rgba(244, 114, 182, 0.45)';
/** The gradient's end, under it where gradients are not drawn. */
const STOP_COLOR = '#f472b6';
/** Stop's icon in every theme: dark reads on both pinks, a light theme's ink does not. */
const STOP_INK = '#1a0716';
/** A lit record button glows red, as the web studio's. */
const RECORD_GLOW = '0 0 14px rgba(255, 122, 122, 0.45)';

type TransportBarProps = {
  readonly isPlaying: boolean;
  readonly onTogglePlay: () => void;
  readonly bpm: number;
  /** Whether the tempo's settings are open above the bar. */
  readonly isTempoOpen: boolean;
  readonly onToggleTempo: () => void;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly isRecording: boolean;
  readonly onToggleRecording: () => void;
  readonly onHelp: () => void;
};

/**
 * The transport at the bottom of the studio, where the thumb rests: undo and redo, the tempo,
 * Play in the middle, recording and help. Memoized: the studio redraws on every step that plays,
 * and none of this changes with it.
 */
export const TransportBar: FC<TransportBarProps> = memo(
  ({
    isPlaying,
    onTogglePlay,
    bpm,
    isTempoOpen,
    onToggleTempo,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    isRecording,
    onToggleRecording,
    onHelp,
  }) => {
    const styles = useStyles();
    const ripples = useRipples();
    const { colors } = useTheme();
    const words = useMessages(TRANSPORT_MESSAGES);
    return (
      <View style={styles.bar}>
        <View style={styles.history}>
          <RoundButton icon="undo" label={words.undo} isDisabled={!canUndo} onPress={onUndo} />
          <RoundButton icon="redo" label={words.redo} isDisabled={!canRedo} onPress={onRedo} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={words.tempo(bpm)}
          accessibilityHint={words.tempoHint}
          accessibilityState={{ expanded: isTempoOpen }}
          onPress={() => {
            feelTick();
            onToggleTempo();
          }}
          style={({ pressed }) => [
            styles.tempo,
            isTempoOpen && styles.tempoOpen,
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.tempoValue}>
            {bpm}
          </Text>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.tempoUnit}>
            BPM
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? words.stop : words.play}
          android_ripple={ripples.over}
          onPress={() => {
            feelPress();
            onTogglePlay();
          }}
          style={({ pressed }) => [
            styles.play,
            isPlaying && styles.stop,
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Icon
            name={isPlaying ? 'stop' : 'play'}
            color={isPlaying ? STOP_INK : colors.onAccent}
            size={PLAY_ICON_SIZE}
          />
        </Pressable>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={words.record}
          accessibilityState={{ checked: isRecording }}
          onPress={() => {
            feelPress();
            onToggleRecording();
          }}
          style={({ pressed }) => [
            styles.round,
            isRecording && styles.recording,
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Icon name="record" color={isRecording ? colors.onAccent : colors.destructive} />
        </Pressable>
        <RoundButton icon="help" label={words.help} onPress={onHelp} />
      </View>
    );
  },
);
TransportBar.displayName = 'TransportBar';

type RoundButtonProps = {
  readonly icon: IconName;
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
};

const RoundButton: FC<RoundButtonProps> = ({ icon, label, isDisabled = false, onPress }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => {
        feelTick();
        onPress();
      }}
      style={({ pressed }) => [styles.round, IS_IOS && pressed && styles.pressed]}
    >
      <Icon name={icon} color={isDisabled ? colors.tertiaryLabel : colors.label} />
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    history: {
      flexDirection: 'row',
      gap: spacing.xs,
    },
    round: {
      width: ROUND_SIZE,
      height: ROUND_SIZE,
      borderRadius: ROUND_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.row,
    },
    recording: {
      backgroundColor: colors.destructive,
      boxShadow: RECORD_GLOW,
    },
    tempo: {
      width: TEMPO_WIDTH,
      minHeight: ROUND_SIZE,
      borderRadius: ROUND_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.row,
    },
    tempoOpen: {
      ...surfaces.buttonOn,
      backgroundColor: colors.raised,
    },
    tempoValue: {
      ...typography.body,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    tempoUnit: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    play: {
      width: PLAY_SIZE,
      height: PLAY_SIZE,
      minWidth: MIN_TOUCH_TARGET,
      borderRadius: PLAY_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accent,
      ...surfaces.glow,
    },
    // Playing, it turns pink to stop, as the web studio's Play does.
    stop: {
      backgroundColor: STOP_COLOR,
      experimental_backgroundImage: STOP_GRADIENT,
      boxShadow: STOP_GLOW,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
  }),
);
