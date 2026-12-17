import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlayMode } from '@/domain/playback/scheduleSteps';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

import { SwingControl } from './SwingControl';
import { TempoControl } from './TempoControl';

const PLAY_BUTTON_WIDTH = 88;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** Keeps ▶ and ■ as text, not as emoji. */
const AS_TEXT = '\uFE0E';
/** The web studio's Stop: a pink gradient with a pink glow. */
const STOP_GRADIENT = 'linear-gradient(135deg, #fb7185, #f472b6)';
const STOP_GLOW = '0 0 14px rgba(244, 114, 182, 0.45)';
/** The gradient's end, under it where gradients are not drawn. */
const STOP_COLOR = '#f472b6';
/** Stop's label in every theme: dark text reads on both pinks, a light theme's ink does not. */
const STOP_INK = '#1a0716';
/** The web studio's two modes: loop the pattern on screen, or play the arrangement. */
const MODE_LABELS = {
  pattern: 'PAT',
  song: 'SONG',
} as const satisfies Record<PlayMode, string>;
/** What screen readers say for each mode, in full words. */
const MODE_NAMES = {
  pattern: 'Pattern',
  song: 'Song',
} as const satisfies Record<PlayMode, string>;
const MODES = ['pattern', 'song'] as const satisfies readonly PlayMode[];

type TransportBarProps = {
  readonly isPlaying: boolean;
  readonly mode: PlayMode;
  readonly onModeChange: (mode: PlayMode) => void;
  readonly bpm: number;
  readonly swing: number;
  readonly onTogglePlay: () => void;
  readonly onTempoChange: (bpm: number) => void;
  readonly onSwingChange: (swing: number) => void;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
};

/**
 * Play and Stop, whether the pattern on screen loops or the song plays, undo and redo, and the
 * tempo and the swing. Memoized: the studio
 * redraws on every step that plays, and none of this changes with it.
 */
export const TransportBar: FC<TransportBarProps> = memo(
  ({
    isPlaying,
    mode,
    onModeChange,
    bpm,
    swing,
    onTogglePlay,
    onTempoChange,
    onSwingChange,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
  }) => {
    const styles = useStyles();
    const ripples = useRipples();
    return (
      <View style={styles.bar}>
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Stop' : 'Play'}
            android_ripple={ripples.over}
            onPress={onTogglePlay}
            style={({ pressed }) => [
              styles.play,
              isPlaying && styles.stop,
              IS_IOS && pressed && styles.pressed,
            ]}
          >
            <Text
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
              style={[styles.playLabel, isPlaying && styles.stopLabel]}
            >
              {isPlaying ? `■${AS_TEXT} Stop` : `▶${AS_TEXT} Play`}
            </Text>
          </Pressable>
          <View accessibilityRole="radiogroup" accessibilityLabel="Play mode" style={styles.modes}>
            {MODES.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityLabel={MODE_NAMES[option]}
                accessibilityState={{ checked: option === mode }}
                onPress={() => onModeChange(option)}
                style={({ pressed }) => [
                  styles.mode,
                  option === mode && styles.modeSelected,
                  IS_IOS && pressed && styles.pressed,
                ]}
              >
                <Text
                  maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
                  style={[styles.modeLabel, option === mode && styles.modeLabelSelected]}
                >
                  {MODE_LABELS[option]}
                </Text>
              </Pressable>
            ))}
          </View>
          <HistoryButton label="Undo" isDisabled={!canUndo} onPress={onUndo} />
          <HistoryButton label="Redo" isDisabled={!canRedo} onPress={onRedo} />
        </View>
        <View style={styles.settings}>
          <TempoControl bpm={bpm} onChange={onTempoChange} />
          <SwingControl swing={swing} onChange={onSwingChange} />
        </View>
      </View>
    );
  },
);
TransportBar.displayName = 'TransportBar';

type HistoryButtonProps = {
  readonly label: 'Undo' | 'Redo';
  readonly isDisabled: boolean;
  readonly onPress: () => void;
};

const HistoryButton: FC<HistoryButtonProps> = ({ label, isDisabled, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.history, IS_IOS && pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.historyLabel, isDisabled && styles.disabled]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    bar: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
      backgroundColor: colors.bar,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    play: {
      minWidth: PLAY_BUTTON_WIDTH,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      borderRadius: radius.card,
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
    playLabel: {
      ...typography.body,
      color: colors.onAccent,
    },
    stopLabel: {
      color: STOP_INK,
    },

    modes: {
      flex: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.outline,
      borderRadius: radius.tab,
    },
    mode: {
      flex: 1,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.button,
    },
    modeSelected: {
      backgroundColor: colors.accent,
    },
    modeLabel: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    modeLabelSelected: {
      color: colors.onAccent,
    },
    history: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
      ...surfaces.button,
    },
    historyLabel: {
      ...typography.footnote,
      color: colors.label,
    },
    disabled: {
      color: colors.tertiaryLabel,
    },
    settings: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
  }),
);
