import { memo, useCallback, useState, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import type { ChordShape } from '@/domain/music/chords';
import type { Steps } from '@/domain/song/limits';
import { useMessages } from '@/features/language/LanguageProvider';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { ROLL_MESSAGES } from './rollMessages';

type RollWords = (typeof ROLL_MESSAGES)['en'];

/** The web studio's Draw menu, in its order. */
const SHAPES = [
  'note',
  'scale',
  'scale7',
  'major',
  'minor',
  'maj7',
  'min7',
  'dom7',
  'sus4',
  'power',
  'octave',
] as const satisfies readonly ChordShape[];

/** The web studio's Length menu: a fixed length, in steps, with how a musician writes it. */
const LENGTHS = [
  { value: 1, label: '1/16' },
  { value: 2, label: '1/8' },
  { value: 4, label: '1/4' },
  { value: 8, label: '1/2' },
] as const satisfies readonly Choice<Steps>[];
const BAR_LENGTH: Steps = 16;

const shapeChoices = (words: RollWords): readonly Choice<ChordShape>[] =>
  SHAPES.map((shape) => ({ value: shape, label: words.shapes[shape] }));

/** The last length used, or a fixed one. */
const lengthChoices = (words: RollWords): readonly Choice<Steps | undefined>[] => [
  { value: undefined, label: words.lastUsed },
  ...LENGTHS,
  { value: BAR_LENGTH, label: words.oneBar },
];

/** The web studio's transpose buttons: an octave or a semitone, down or up. */
const transpositions = (words: RollWords) =>
  [
    { semitones: -12, label: '−12', spoken: words.octaveDown },
    { semitones: -1, label: '−1', spoken: words.semitoneDown },
    { semitones: 1, label: '+1', spoken: words.semitoneUp },
    { semitones: 12, label: '+12', spoken: words.octaveUp },
  ] as const;

/** How the notes are laid out: the keyboard with time running down, or the classic roll. */
export type RollLayout = 'keys' | 'roll';
const LAYOUTS = ['keys', 'roll'] as const satisfies readonly RollLayout[];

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
  const words = useMessages(ROLL_MESSAGES);
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useCallback(() => setIsOpen((wasOpen) => !wasOpen), []);
  const summary = summaryOf(tools, words);
  return (
    <View style={styles.toolbar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={words.toolsSpoken(summary)}
        accessibilityState={{ expanded: isOpen }}
        onPress={toggle}
        style={({ pressed }) => [styles.fold, IS_IOS && pressed && styles.pressed]}
      >
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.foldLabel}>
          {`${words.tools} ${isOpen ? '▴' : '▾'}`}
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
const summaryOf = ({ shape, length, snapsToKey }: RollToolbarProps, words: RollWords): string => {
  // The menu's "Last used" says which length on its own only beside the other lengths.
  const lengthLabel =
    length === undefined
      ? words.lastLength
      : lengthChoices(words).find((choice) => choice.value === length)?.label;
  return [words.shapes[shape], lengthLabel, snapsToKey ? words.snap : undefined]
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
  const words = useMessages(ROLL_MESSAGES);
  return (
    <>
      <ChoiceChips
        name={words.layout}
        choices={LAYOUTS.map((value) => ({ value, label: words.layouts[value] }))}
        selected={layout}
        onSelect={onLayoutChange}
      />
      <ChoiceChips
        name={words.draw}
        choices={shapeChoices(words)}
        selected={shape}
        onSelect={onShape}
      />
      <ChoiceChips
        name={words.length}
        choices={lengthChoices(words)}
        selected={length}
        onSelect={onLength}
      />
      <View style={styles.row}>
        <View style={styles.snap}>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.snapLabel}>
            {words.snap}
          </Text>
          <Switch accessibilityLabel={words.snap} value={snapsToKey} onValueChange={onSnap} />
        </View>
        <View
          accessibilityRole="toolbar"
          accessibilityLabel={words.transpose}
          style={styles.buttons}
        >
          {transpositions(words).map(({ semitones, label, spoken }) => (
            <ToolButton
              key={semitones}
              label={label}
              spoken={spoken}
              isDisabled={!hasNotes}
              onPress={() => onTranspose(semitones)}
            />
          ))}
          <ToolButton
            label={words.clear}
            spoken={words.clear}
            isDisabled={!hasNotes}
            onPress={onClear}
          />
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
