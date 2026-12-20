import { memo, useMemo, type FC } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type ViewStyle,
} from 'react-native';

import type { Steps } from '@/domain/song/limits';
import { useMessages } from '@/features/language/LanguageProvider';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { glowOf } from '@/theme/glow';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';

import { isShadedBeat, type StepLook } from './stepLooks';

/** A hit glows in its channel's color, a loud hit white, as the web studio draws them. */
const HIT_GLOW_RADIUS = 10;
const HIT_GLOW_ALPHA = 0.6;
/** iOS shows a press by shrinking the step a little; Android uses its ripple instead. */
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** How strongly a held note tints its steps, as the web studio's 30% mix. */
const HELD_OPACITY = 0.3;

type StepCellProps = {
  readonly step: Steps;
  readonly look: StepLook;
  readonly width: number;
  readonly color: string;
};

type DrumStepCellProps = StepCellProps & {
  readonly channelName: string;
  /** A tap sets a hit; a long press, a loud one. */
  readonly onTap: (step: Steps, isLoud: boolean) => void;
};

/** One step of a drum channel: tap to set or clear a hit, long press for a loud hit. */
export const DrumStepCell: FC<DrumStepCellProps> = memo(
  ({ step, look, width, color, channelName, onTap }) => {
    const styles = useStyles();
    const ripples = useRipples();
    const { rack } = useMessages(STUDIO_MESSAGES);
    const actions = useMemo(
      () => [{ name: 'activate' }, { name: 'longpress', label: rack.loudHit }],
      [rack.loudHit],
    );
    const onAccessibilityAction = (event: AccessibilityActionEvent) => {
      onTap(step, event.nativeEvent.actionName === 'longpress');
    };
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={rack.step(channelName, step + 1)}
        accessibilityValue={{ text: rack.looks[look] }}
        accessibilityActions={actions}
        onAccessibilityAction={onAccessibilityAction}
        onPress={() => onTap(step, false)}
        onLongPress={() => onTap(step, true)}
        android_ripple={ripples.over}
        style={({ pressed }) => [styles.cell, { width }, IS_IOS && pressed && styles.pressed]}
      >
        <StepMark step={step} look={look} color={color} />
      </Pressable>
    );
  },
);
DrumStepCell.displayName = 'DrumStepCell';

/** One step of an instrument channel; its notes are drawn in the piano roll. */
export const NoteStepCell: FC<StepCellProps> = memo(({ step, look, width, color }) => {
  const styles = useStyles();
  return (
    <View style={[styles.cell, styles.noteCell, { width }]}>
      <StepMark step={step} look={look} color={color} />
    </View>
  );
});
NoteStepCell.displayName = 'NoteStepCell';

type StepMarkProps = Omit<StepCellProps, 'width'>;

const StepMark: FC<StepMarkProps> = ({ step, look, color }) => {
  const styles = useStyles();
  const { colors, radius } = useTheme();
  const restBackground = isShadedBeat(step) ? styles.shaded : styles.empty;
  return (
    <View style={[styles.mark, restBackground]}>
      {look !== 'rest' && (
        <View
          style={fillStyleOf({
            look,
            color,
            loudColor: colors.loudStep,
            cornerRadius: radius.step,
          })}
        />
      )}
    </View>
  );
};

/**
 * The fill of each look in each channel color, made once: the rack draws hundreds of steps and
 * redraws them as the song plays, so no step builds its styles again.
 */
const fillStyles = new Map<string, ViewStyle>();

type StepFill = {
  readonly look: Exclude<StepLook, 'rest'>;
  readonly color: string;
  readonly loudColor: string;
  readonly cornerRadius: number;
};

const fillStyleOf = ({ look, color, loudColor, cornerRadius }: StepFill): ViewStyle => {
  const key = `${look}${color}${loudColor}${cornerRadius}`;
  const cached = fillStyles.get(key);
  if (cached !== undefined) return cached;
  const lit: ViewStyle =
    look === 'held'
      ? { backgroundColor: color, opacity: HELD_OPACITY }
      : {
          backgroundColor: look === 'loud' ? loudColor : color,
          boxShadow: glowOf(color, HIT_GLOW_RADIUS, HIT_GLOW_ALPHA),
        };
  const style: ViewStyle = {
    ...StyleSheet.absoluteFill,
    borderRadius: cornerRadius,
    borderCurve: 'continuous',
    ...lit,
  };
  fillStyles.set(key, style);
  return style;
};

const useStyles = themedStyles(({ colors, radius }: Theme) =>
  StyleSheet.create({
    cell: {
      height: '100%',
      padding: spacing.xs / 2,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    noteCell: {
      paddingVertical: spacing.sm,
    },
    mark: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.separator,
      borderRadius: radius.step,
    },
    empty: {
      backgroundColor: colors.cell,
    },
    shaded: {
      backgroundColor: colors.cellAlternate,
    },
  }),
);
