import { memo, useCallback, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

import type { StepMove } from '../useStudioPlayback';
import { useTapTempo } from './useTapTempo';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const RIPPLE = { color: colors.ripple, foreground: true } as const;

type TransportToolsProps = {
  readonly isMetronomeOn: boolean;
  readonly isRecording: boolean;
  readonly onToggleMetronome: () => void;
  readonly onToggleRecording: () => void;
  readonly onStep: (move: StepMove) => void;
  readonly onTempoChange: (bpm: number) => void;
};

/**
 * The web studio's smaller transport buttons: step by step back and forward, the metronome,
 * recording, and TAP to set the tempo by tapping along. Memoized, as the transport is.
 */
export const TransportTools: FC<TransportToolsProps> = memo(
  ({ isMetronomeOn, isRecording, onToggleMetronome, onToggleRecording, onStep, onTempoChange }) => {
    const tap = useTapTempo(onTempoChange);
    const stepBack = useCallback(() => onStep(-1), [onStep]);
    const stepForward = useCallback(() => onStep(1), [onStep]);

    return (
      <View style={styles.tools}>
        <View accessibilityRole="toolbar" accessibilityLabel="Step by step" style={styles.group}>
          <ToolButton label="|◀" spoken="One step back" onPress={stepBack} />
          <ToolButton label="▶|" spoken="One step forward" onPress={stepForward} />
        </View>
        <View style={styles.group}>
          <ToolToggle
            label="♩"
            spoken="Metronome"
            isOn={isMetronomeOn}
            onPress={onToggleMetronome}
          />
          <ToolToggle
            label="●"
            spoken="Record"
            isOn={isRecording}
            isRecord
            onPress={onToggleRecording}
          />
          <ToolButton label="TAP" spoken="Tap the beat to set the tempo" onPress={tap} />
        </View>
      </View>
    );
  },
);
TransportTools.displayName = 'TransportTools';

type ToolButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly onPress: () => void;
};

const ToolButton: FC<ToolButtonProps> = ({ label, spoken, onPress }) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      android_ripple={RIPPLE}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

type ToolToggleProps = ToolButtonProps & {
  readonly isOn: boolean;
  /** Red while on, as a recording light. */
  readonly isRecord?: boolean;
};

const ToolToggle: FC<ToolToggleProps> = ({ label, spoken, isOn, isRecord = false, onPress }) => {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={spoken}
      accessibilityState={{ checked: isOn }}
      android_ripple={RIPPLE}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tool,
        isOn && (isRecord ? styles.recording : styles.on),
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, isOn && styles.labelOn]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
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
    borderRadius: radius.tab,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  on: {
    backgroundColor: colors.accent,
  },
  recording: {
    backgroundColor: colors.destructive,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
  labelOn: {
    color: colors.onAccent,
  },
});
