import { memo, useCallback, type FC } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';

import type { PlayMode } from '@/domain/playback/scheduleSteps';
import type { StepMove } from '@/domain/playback/stepping';
import { useMessages } from '@/features/language/LanguageProvider';
import { feelTick } from '@/platform/haptics';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/ui/Icon';

import { SwingControl } from './SwingControl';
import { TempoControl } from './TempoControl';
import { TRANSPORT_MESSAGES } from './transportMessages';
import { useTapTempo } from './useTapTempo';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** The web studio's two modes: loop the pattern on screen, or play the arrangement. */
const MODES = ['pattern', 'song'] as const satisfies readonly PlayMode[];

type PlaySettingsProps = {
  readonly mode: PlayMode;
  readonly onModeChange: (mode: PlayMode) => void;
  readonly bpm: number;
  readonly swing: number;
  /** Tempos set by one round of tapping carry the same gesture number. */
  readonly onTempoChange: (bpm: number, gesture?: number) => void;
  readonly onSwingChange: (swing: number) => void;
  readonly isMetronomeOn: boolean;
  readonly onToggleMetronome: () => void;
  readonly onStep: (move: StepMove) => void;
};

/**
 * How the song plays, opened from the tempo above the transport: the tempo and the swing, TAP to
 * set the tempo by tapping along, the metronome, one step back or forward, and whether Play loops
 * the pattern on screen or plays the song. Memoized, as the transport is.
 */
export const PlaySettings: FC<PlaySettingsProps> = memo(
  ({
    mode,
    onModeChange,
    bpm,
    swing,
    onTempoChange,
    onSwingChange,
    isMetronomeOn,
    onToggleMetronome,
    onStep,
  }) => {
    const styles = useStyles();
    const words = useMessages(TRANSPORT_MESSAGES);
    const tap = useTapTempo(onTempoChange);
    const stepBack = useCallback(() => onStep(-1), [onStep]);
    const stepForward = useCallback(() => onStep(1), [onStep]);
    // A tap counts the moment the finger lands, timed by the touch itself, not by a busy thread.
    const tapIn = useCallback(
      (event: GestureResponderEvent) => {
        feelTick();
        tap(event.nativeEvent.timestamp);
      },
      [tap],
    );

    return (
      <View style={styles.settings}>
        <View style={styles.row}>
          <TempoControl bpm={bpm} onChange={onTempoChange} />
          <SwingControl swing={swing} onChange={onSwingChange} />
        </View>
        <View style={styles.row}>
          <View
            accessibilityRole="toolbar"
            accessibilityLabel={words.stepByStep}
            style={styles.group}
          >
            <ToolButton icon="stepBack" spoken={words.stepBack} onPress={stepBack} />
            <ToolButton icon="stepForward" spoken={words.stepForward} onPress={stepForward} />
          </View>
          <View style={styles.group}>
            <MetronomeSwitch isOn={isMetronomeOn} onPress={onToggleMetronome} />
            <ToolButton
              label="TAP"
              spoken={words.tapTempo}
              hint={words.tapHint}
              onPressIn={tapIn}
            />
          </View>
        </View>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={words.modesName}
          style={styles.modes}
        >
          {MODES.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={words.modes[option]}
              accessibilityState={{ checked: option === mode }}
              onPress={() => {
                feelTick();
                onModeChange(option);
              }}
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
                {words.modes[option]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  },
);
PlaySettings.displayName = 'PlaySettings';

type ToolButtonProps = {
  readonly spoken: string;
  readonly hint?: string;
  readonly onPress?: () => void;
  readonly onPressIn?: (event: GestureResponderEvent) => void;
} & (
  | { readonly icon: IconName; readonly label?: never }
  | { readonly label: string; readonly icon?: never }
);

const ToolButton: FC<ToolButtonProps> = ({ icon, label, spoken, hint, onPress, onPressIn }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint={hint}
      android_ripple={ripples.over}
      onPress={onPress}
      onPressIn={onPressIn}
      style={({ pressed }) => [styles.tool, IS_IOS && pressed && styles.pressed]}
    >
      {icon !== undefined ? (
        <Icon name={icon} color={colors.label} />
      ) : (
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.label}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

type MetronomeSwitchProps = {
  readonly isOn: boolean;
  readonly onPress: () => void;
};

const MetronomeSwitch: FC<MetronomeSwitchProps> = ({ isOn, onPress }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { colors } = useTheme();
  const words = useMessages(TRANSPORT_MESSAGES);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={words.metronome}
      accessibilityState={{ checked: isOn }}
      android_ripple={ripples.over}
      onPress={() => {
        feelTick();
        onPress();
      }}
      style={({ pressed }) => [styles.tool, isOn && styles.on, IS_IOS && pressed && styles.pressed]}
    >
      <Icon name="metronome" color={isOn ? colors.onAccent : colors.label} />
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    settings: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    group: {
      flexDirection: 'row',
      gap: spacing.xs,
    },
    tool: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
      ...surfaces.button,
    },
    // A solid outline and a glow as well as a color, so on and off differ by more than color.
    on: {
      ...surfaces.buttonOn,
      backgroundColor: colors.accent,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
    modes: {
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
      color: colors.secondaryLabel,
    },
    modeLabelSelected: {
      color: colors.onAccent,
    },
  }),
);
