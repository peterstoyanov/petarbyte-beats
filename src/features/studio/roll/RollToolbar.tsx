import { memo, useCallback, useState, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import type { ChordShape } from '@/domain/music/chords';
import type { Steps } from '@/domain/song/limits';
import { ChoiceChips, type Choice } from '@/features/studio/ChoiceChips';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** The web studio's Draw menu, in its order and words. */
const SHAPE_CHOICES: readonly Choice<ChordShape>[] = [
  { value: 'note', label: 'Single note' },
  { value: 'scale', label: 'Chord in key' },
  { value: 'scale7', label: '7th chord in key' },
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Minor' },
  { value: 'maj7', label: 'Maj7' },
  { value: 'min7', label: 'Min7' },
  { value: 'dom7', label: 'Dom7' },
  { value: 'sus4', label: 'Sus4' },
  { value: 'power', label: 'Power' },
  { value: 'octave', label: 'Octave' },
];

/** The web studio's Length menu: the last length used, or a fixed one, in steps. */
const LENGTH_CHOICES: readonly Choice<Steps | undefined>[] = [
  { value: undefined, label: 'Last used' },
  { value: 1, label: '1/16' },
  { value: 2, label: '1/8' },
  { value: 4, label: '1/4' },
  { value: 8, label: '1/2' },
  { value: 16, label: '1 bar' },
];

/** The web studio's transpose buttons: an octave or a semitone, down or up. */
const TRANSPOSITIONS = [
  { semitones: -12, label: '−12', spoken: 'An octave down' },
  { semitones: -1, label: '−1', spoken: 'A semitone down' },
  { semitones: 1, label: '+1', spoken: 'A semitone up' },
  { semitones: 12, label: '+12', spoken: 'An octave up' },
] as const;

/** How the notes are laid out: the keyboard with time running down, or the classic roll. */
export type RollLayout = 'keys' | 'roll';
const LAYOUT_CHOICES: readonly Choice<RollLayout>[] = [
  { value: 'keys', label: 'Keys' },
  { value: 'roll', label: 'Roll' },
];

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type RollToolbarProps = {
  readonly shape: ChordShape;
  readonly onShape: (shape: ChordShape) => void;
  /** A fixed length for drawn notes, or undefined for the last one used. */
  readonly length: Steps | undefined;
  readonly onLength: (length: Steps | undefined) => void;
  readonly snapsToKey: boolean;
  readonly onSnap: (snapsToKey: boolean) => void;
  readonly onTranspose: (semitones: number) => void;
  readonly onClear: () => void;
  readonly hasNotes: boolean;
  readonly layout: RollLayout;
  readonly onLayoutChange: (layout: RollLayout) => void;
};

/**
 * The piano roll's tools, as the web studio's bar above its roll: the layout, what a tap draws,
 * how long, whether notes snap to the key, transposing, and clearing the channel.
 *
 * On a phone the tools would leave the roll a sliver of the screen, so they fold into one line
 * that says what a tap draws, and open when asked.
 */
export const RollToolbar: FC<RollToolbarProps> = memo((tools) => {
  const styles = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useCallback(() => setIsOpen((wasOpen) => !wasOpen), []);
  const summary = summaryOf(tools);
  return (
    <View style={styles.toolbar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tools: ${summary}`}
        accessibilityState={{ expanded: isOpen }}
        onPress={toggle}
        style={({ pressed }) => [styles.fold, IS_IOS && pressed && styles.pressed]}
      >
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.foldLabel}>
          {isOpen ? 'Tools ▴' : 'Tools ▾'}
        </Text>
        <Text
          maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
          numberOfLines={1}
          style={styles.summary}
        >
          {summary}
        </Text>
      </Pressable>
      {isOpen && (
        // On a short screen the open tools scroll rather than push the roll off it.
        <ScrollView style={styles.openTools} contentContainerStyle={styles.toolbar}>
          <OpenTools {...tools} />
        </ScrollView>
      )}
    </View>
  );
});
RollToolbar.displayName = 'RollToolbar';

/** What a tap draws, in the words of the menus. */
const summaryOf = ({ shape, length, snapsToKey }: RollToolbarProps): string => {
  const shapeLabel = SHAPE_CHOICES.find((choice) => choice.value === shape)?.label;
  // The menu's "Last used" says which length on its own only beside the other lengths.
  const lengthLabel =
    length === undefined
      ? 'Last length'
      : LENGTH_CHOICES.find((choice) => choice.value === length)?.label;
  return [shapeLabel, lengthLabel, snapsToKey ? 'Snap to scale' : undefined]
    .filter((part) => part !== undefined)
    .join(' · ');
};

const OpenTools: FC<RollToolbarProps> = ({
  shape,
  onShape,
  length,
  onLength,
  snapsToKey,
  onSnap,
  onTranspose,
  onClear,
  hasNotes,
  layout,
  onLayoutChange,
}) => {
  const styles = useStyles();
  return (
    <>
      <ChoiceChips
        name="Layout"
        choices={LAYOUT_CHOICES}
        selected={layout}
        onSelect={onLayoutChange}
      />
      <ChoiceChips name="Draw" choices={SHAPE_CHOICES} selected={shape} onSelect={onShape} />
      <ChoiceChips name="Length" choices={LENGTH_CHOICES} selected={length} onSelect={onLength} />
      <View style={styles.row}>
        <View style={styles.snap}>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.snapLabel}>
            Snap to scale
          </Text>
          <Switch accessibilityLabel="Snap to scale" value={snapsToKey} onValueChange={onSnap} />
        </View>
        <View accessibilityRole="toolbar" accessibilityLabel="Transpose" style={styles.buttons}>
          {TRANSPOSITIONS.map(({ semitones, label, spoken }) => (
            <ToolButton
              key={semitones}
              label={label}
              spoken={spoken}
              isDisabled={!hasNotes}
              onPress={() => onTranspose(semitones)}
            />
          ))}
          <ToolButton label="Clear" spoken="Clear" isDisabled={!hasNotes} onPress={onClear} />
        </View>
      </View>
    </>
  );
};

type ToolButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
};

const ToolButton: FC<ToolButtonProps> = ({ label, spoken, isDisabled, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, IS_IOS && pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.buttonLabel, isDisabled && styles.disabled]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    toolbar: {
      flexShrink: 1,
      gap: spacing.sm,
      paddingBottom: spacing.sm,
    },
    openTools: {
      flexGrow: 0,
      flexShrink: 1,
    },
    fold: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: MIN_TOUCH_TARGET,
      marginHorizontal: spacing.lg,
      paddingHorizontal: spacing.md,
      ...surfaces.button,
    },
    foldLabel: {
      ...typography.subhead,
      color: colors.label,
    },
    summary: {
      ...typography.footnote,
      flex: 1,
      color: colors.secondaryLabel,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    snap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    snapLabel: {
      ...typography.subhead,
      color: colors.label,
    },
    buttons: {
      flexDirection: 'row',
      gap: spacing.xs,
    },
    button: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
      ...surfaces.button,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    buttonLabel: {
      ...typography.subhead,
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    disabled: {
      color: colors.tertiaryLabel,
    },
  }),
);
