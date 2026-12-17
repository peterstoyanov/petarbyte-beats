import { memo, useCallback, type FC } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';

import type { StepMove } from '@/domain/playback/stepping';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

import { useTapTempo } from './useTapTempo';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** A lit record button glows red, as the web studio's. */
const RECORD_GLOW = '0 0 14px rgba(255, 122, 122, 0.45)';
/** Asks for a symbol drawn as text, so iOS never turns these into color emoji. */
const AS_TEXT = '︎';

type TransportToolsProps = {
  readonly isMetronomeOn: boolean;
  readonly isRecording: boolean;
  readonly onToggleMetronome: () => void;
  readonly onToggleRecording: () => void;
  readonly onStep: (move: StepMove) => void;
  /** Tempos set by one round of tapping carry the same gesture number. */
  readonly onTempoChange: (bpm: number, gesture: number) => void;
  readonly onOpenCoach: () => void;
  /** What the coach can be asked about, read out with its button. */
  readonly coachHint: string;
};

/**
 * The web studio's smaller transport buttons: step by step back and forward, the metronome,
 * recording, TAP to set the tempo by tapping along, and the coach. Memoized, as the transport is.
 */
export const TransportTools: FC<TransportToolsProps> = memo(
  ({
    isMetronomeOn,
    isRecording,
    onToggleMetronome,
    onToggleRecording,
    onStep,
    onTempoChange,
    onOpenCoach,
    coachHint,
  }) => {
    const styles = useStyles();
    const tap = useTapTempo(onTempoChange);
    const stepBack = useCallback(() => onStep(-1), [onStep]);
    const stepForward = useCallback(() => onStep(1), [onStep]);
    // A tap counts the moment the finger lands, timed by the touch itself, not by a busy thread.
    const tapIn = useCallback(
      (event: GestureResponderEvent) => tap(event.nativeEvent.timestamp),
      [tap],
    );

    return (
      <View style={styles.tools}>
        <View accessibilityRole="toolbar" accessibilityLabel="Step by step" style={styles.group}>
          <ToolButton label={`|◀${AS_TEXT}`} spoken="One step back" onPress={stepBack} />
          <ToolButton label={`▶${AS_TEXT}|`} spoken="One step forward" onPress={stepForward} />
        </View>
        <View accessibilityRole="toolbar" accessibilityLabel="Tools" style={styles.group}>
          <ToolToggle
            label={`♩${AS_TEXT}`}
            spoken="Metronome"
            tone="accent"
            isOn={isMetronomeOn}
            onPress={onToggleMetronome}
          />
          <ToolToggle
            label={`●${AS_TEXT}`}
            spoken="Record"
            tone="record"
            isOn={isRecording}
            onPress={onToggleRecording}
          />
          <ToolButton
            label="TAP"
            spoken="Tap tempo"
            hint="Tap along with the beat three times or more."
            onPressIn={tapIn}
          />
        </View>
        <ToolButton label="Coach" spoken="Coach" hint={`${coachHint}.`} onPress={onOpenCoach} />
      </View>
    );
  },
);
TransportTools.displayName = 'TransportTools';

type ToolButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly hint?: string;
  readonly onPress?: () => void;
  readonly onPressIn?: (event: GestureResponderEvent) => void;
};

const ToolButton: FC<ToolButtonProps> = ({ label, spoken, hint, onPress, onPressIn }) => {
  const styles = useStyles();
  const ripples = useRipples();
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
      <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
};

type ToolToggleProps = {
  readonly label: string;
  readonly spoken: string;
  /** The color it lights in while on: the accent, or red as a recording light. */
  readonly tone: 'accent' | 'record';
  readonly isOn: boolean;
  readonly onPress: () => void;
};

const ToolToggle: FC<ToolToggleProps> = ({ label, spoken, tone, isOn, onPress }) => {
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
        styles.tool,
        isOn && [styles.on, styles[tone]],
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.label, isOn && styles.labelOn]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    tools: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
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
    on: surfaces.buttonOn,
    accent: {
      backgroundColor: colors.accent,
    },
    record: {
      borderColor: colors.destructive,
      backgroundColor: colors.destructive,
      boxShadow: RECORD_GLOW,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    labelOn: {
      color: colors.onAccent,
    },
  }),
);
