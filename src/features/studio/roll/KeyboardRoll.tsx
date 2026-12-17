import { memo, useCallback, useMemo, useState, type FC } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type AccessibilityActionEvent,
} from 'react-native';

import type { DrawSettings } from '@/domain/editing/noteDrag';
import { isInKey } from '@/domain/music/chords';
import { noteName, pitchClassOf, type MidiNote } from '@/domain/music/notes';
import { parseKey } from '@/domain/music/scales';
import { STEPS_PER_BAR, stepCount, type Steps } from '@/domain/song/limits';
import type { InstrumentChannel, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, soundGroup } from '@/domain/sounds/catalog';
import { BarPicker, useShownBar } from '@/features/studio/BarPicker';
import { useStageWidth } from '@/features/studio/StageWidth';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';
import { feelTick } from '@/platform/haptics';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';

import {
  cellKey,
  cellLooks,
  columnsFor,
  endNoteEdit,
  movedWindow,
  openingNote,
  playableNotes,
  shownNotes,
  STEP_LABEL_WIDTH,
  type CellLook,
} from './keyColumns';
import { tapEdit, type RollContext, type RollEdit } from './rollDrag';

/** A step is short enough that most of a bar is in view, and still a finger tall. */
const STEP_HEIGHT = 32;
const KEY_HEIGHT = 60;
/** The room each side of a key, so keys read as keys. */
const KEY_GAP = 1;
/** A drawn note lasts two steps until a long press leaves another length, as in the roll. */
const FIRST_DRAW_LENGTH = 2;
/** A pressed key sounds as a key of the roll does. */
const KEY_VELOCITY = 0.75;
const HELD_OPACITY = 0.4;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const EMPTY_NOTES: readonly Note[] = [];
const CELL_ACTIONS = [
  { name: 'activate' },
  { name: 'longpress', label: 'End the note here' },
] as const;
const SPOKEN_LOOKS = {
  start: 'note',
  held: 'held',
  rest: 'rest',
} as const satisfies Record<CellLook, string>;

type KeyboardRollProps = {
  readonly song: Song;
  readonly channel: InstrumentChannel;
  readonly pattern: Pattern;
  readonly playhead: PlayingStep | undefined;
  /** What a tap draws, and whether notes snap to the song's key: the toolbar's Draw and Snap. */
  readonly draw: Omit<DrawSettings, 'key'>;
  /** How long drawn notes are, or undefined for as long as the last long press left one. */
  readonly fixedLength: Steps | undefined;
  readonly onEdit: (edit: RollEdit) => void;
  readonly onHear: (midi: MidiNote, velocity: number) => void;
  /** Told of a key pressed, besides hearing it, so a key can record a note. */
  readonly onPressKey: (midi: MidiNote) => void;
};

/**
 * An instrument's notes on a phone: time runs down the screen, a bar at a time, and each column
 * is a note of the song's key, so no tap lands on a wrong note; all twelve are a switch away. Keys
 * at the bottom, where the thumbs are, play their column's note and, while recording, write it
 * into the pattern. A tap on a step draws a note there or removes the one on it; a long press ends
 * the note above it there.
 */
export const KeyboardRoll: FC<KeyboardRollProps> = memo(
  ({ song, channel, pattern, playhead, draw, fixedLength, onEdit, onHear, onPressKey }) => {
    const styles = useStyles();
    const theme = useTheme();
    const stageWidth = useStageWidth();
    const columns = columnsFor(stageWidth);
    const { lowest, highest } = INSTRUMENTS[channel.sound];
    const range = useMemo(() => ({ lowest, highest }), [lowest, highest]);
    const songKey = useMemo(() => parseKey(song.key), [song.key]);
    const notes = pattern.notes[channel.id] ?? EMPTY_NOTES;
    const steps = stepCount(pattern.bars);
    const [isChromaticChosen, setChromatic] = useState(false);
    // A note out of the key has no column of the key, so while there is one all twelve show, and
    // no note is out of sight or out of reach.
    const hasNotesOutOfKey = useMemo(
      () => songKey !== undefined && notes.some((note) => !isInKey(note.midi, songKey)),
      [notes, songKey],
    );
    const isChromatic = isChromaticChosen || hasNotesOutOfKey;
    const [lowestShown, setLowestShown] = useState(() =>
      openingNote(notes, soundGroup(channel.sound) === 'Bass'),
    );
    const playable = useMemo(
      () => playableNotes(range, songKey, isChromatic),
      [range, songKey, isChromatic],
    );
    const shown = useMemo(
      () => shownNotes(playable, lowestShown, columns.count),
      [playable, lowestShown, columns.count],
    );
    const [lastLength, setLastLength] = useState<Steps>(FIRST_DRAW_LENGTH);
    const playingStep = playhead?.patternName === pattern.name ? playhead.step : undefined;
    const bar = useShownBar(pattern, playingStep);
    const looks = useMemo(() => cellLooks(notes), [notes]);
    const color = soundColorIn(theme, channel.sound);

    const context = useMemo<RollContext>(
      () => ({
        notes,
        draw: { ...draw, key: songKey },
        drawLength: fixedLength ?? lastLength,
        steps,
        stepWidth: columns.width,
        range,
      }),
      [notes, draw, songKey, fixedLength, lastLength, steps, columns.width, range],
    );

    const tapCell = useCallback(
      (step: Steps, midi: MidiNote) => {
        feelTick();
        const edit = tapEdit({ step, midi, x: 0 }, context);
        onEdit(edit);
        for (const added of edit.add) onHear(added.midi, added.velocity);
      },
      [context, onEdit, onHear],
    );
    const holdCell = useCallback(
      (step: Steps, midi: MidiNote) => {
        const edit = endNoteEdit(context.notes, step, midi, steps);
        if (edit === undefined) return;
        feelTick();
        onEdit(edit);
        const [stretched] = edit.add;
        if (stretched !== undefined) setLastLength(stretched.length);
      },
      [context.notes, steps, onEdit],
    );
    const pressKey = useCallback(
      (midi: MidiNote) => {
        feelTick();
        onHear(midi, KEY_VELOCITY);
        onPressKey(midi);
      },
      [onHear, onPressKey],
    );
    const move = (direction: 1 | -1) => {
      const next = movedWindow(playable, shown, direction);
      if (next !== undefined) setLowestShown(next);
    };
    const first = shown[0];
    const last = shown.at(-1);
    const canGoLower = first !== undefined && first > (playable[0] ?? first);
    const canGoHigher = last !== undefined && last < (playable.at(-1) ?? last);
    const firstStep = bar.shown * STEPS_PER_BAR;
    const barSteps = Array.from({ length: STEPS_PER_BAR }, (_, index) => firstStep + index);

    return (
      <View style={styles.roll}>
        <BarPicker bars={pattern.bars} bar={bar} />
        <View style={styles.header}>
          <WindowButton
            label="‹"
            spoken="Lower notes"
            isDisabled={!canGoLower}
            onPress={() => move(-1)}
          />
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.window}>
            {first !== undefined && last !== undefined
              ? `${noteName(first)} – ${noteName(last)}`
              : ''}
          </Text>
          <WindowButton
            label="›"
            spoken="Higher notes"
            isDisabled={!canGoHigher}
            onPress={() => move(1)}
          />
          <View style={styles.chromatic}>
            <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.chromaticLabel}>
              All 12
            </Text>
            <Switch
              accessibilityLabel="All twelve notes"
              accessibilityHint={
                hasNotesOutOfKey
                  ? 'On while this pattern has notes out of the key, so they stay in sight.'
                  : "Off, only the notes of the song's key are shown."
              }
              value={isChromatic}
              disabled={hasNotesOutOfKey}
              onValueChange={setChromatic}
            />
          </View>
        </View>
        <ScrollView style={styles.roll} contentContainerStyle={styles.grid}>
          {barSteps.map((step) => (
            <View key={step} style={[styles.stepRow, step % 4 === 0 && styles.beatRow]}>
              <Text
                maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
                style={styles.stepNumber}
                importantForAccessibility="no"
                accessibilityElementsHidden
              >
                {step % 4 === 0 ? (step % STEPS_PER_BAR) / 4 + 1 : ''}
              </Text>
              {shown.map((midi) => (
                <NoteCell
                  key={midi}
                  step={step}
                  midi={midi}
                  look={looks.get(cellKey(step, midi)) ?? 'rest'}
                  width={columns.width}
                  color={color}
                  isPlaying={step === playingStep}
                  onTap={tapCell}
                  onHold={holdCell}
                />
              ))}
            </View>
          ))}
        </ScrollView>
        <View style={styles.keys}>
          <View style={styles.keysGutter} />
          {shown.map((midi) => (
            <Pressable
              key={midi}
              accessibilityRole="button"
              accessibilityLabel={`Play ${noteName(midi)}`}
              onPressIn={() => pressKey(midi)}
              style={({ pressed }) => [
                styles.key,
                { width: columns.width - KEY_GAP * 2 },
                songKey?.root === pitchClassOf(midi) && styles.rootKey,
                pressed && styles.keyDown,
              ]}
            >
              <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.keyName}>
                {noteName(midi)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  },
);
KeyboardRoll.displayName = 'KeyboardRoll';

type NoteCellProps = {
  readonly step: Steps;
  readonly midi: MidiNote;
  readonly look: CellLook;
  readonly width: number;
  readonly color: string;
  readonly isPlaying: boolean;
  readonly onTap: (step: Steps, midi: MidiNote) => void;
  readonly onHold: (step: Steps, midi: MidiNote) => void;
};

const NoteCell: FC<NoteCellProps> = memo(
  ({ step, midi, look, width, color, isPlaying, onTap, onHold }) => {
    const styles = useStyles();
    const onAccessibilityAction = (event: AccessibilityActionEvent) =>
      event.nativeEvent.actionName === 'longpress' ? onHold(step, midi) : onTap(step, midi);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${noteName(midi)}, step ${step + 1}`}
        accessibilityValue={{ text: SPOKEN_LOOKS[look] }}
        accessibilityActions={CELL_ACTIONS}
        onAccessibilityAction={onAccessibilityAction}
        onPress={() => onTap(step, midi)}
        onLongPress={() => onHold(step, midi)}
        style={({ pressed }) => [styles.cell, { width }, IS_IOS && pressed && styles.pressed]}
      >
        <View style={[styles.mark, isPlaying && styles.playing]}>
          {look !== 'rest' && (
            <View
              style={[
                StyleSheet.absoluteFill,
                styles.fill,
                { backgroundColor: color },
                look === 'held' && styles.held,
              ]}
            />
          )}
        </View>
      </Pressable>
    );
  },
);
NoteCell.displayName = 'NoteCell';

type WindowButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
};

const WindowButton: FC<WindowButtonProps> = ({ label, spoken, isDisabled, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.windowButton, IS_IOS && pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.windowArrow, isDisabled && styles.disabled]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    roll: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xs,
    },
    windowButton: {
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      ...surfaces.button,
    },
    windowArrow: {
      ...typography.body,
      color: colors.label,
    },
    disabled: {
      color: colors.tertiaryLabel,
    },
    window: {
      ...typography.subhead,
      minWidth: 72,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    chromatic: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.sm,
    },
    chromaticLabel: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    grid: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
    },
    stepRow: {
      height: STEP_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
    },
    beatRow: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.outline,
    },
    stepNumber: {
      width: STEP_LABEL_WIDTH,
      ...typography.caption,
      color: colors.secondaryLabel,
    },
    cell: {
      height: STEP_HEIGHT,
      padding: 2,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    mark: {
      flex: 1,
      borderRadius: radius.step,
      borderWidth: 1,
      borderColor: colors.separator,
      backgroundColor: colors.cell,
    },
    playing: {
      borderColor: colors.accent,
      backgroundColor: colors.cellAlternate,
    },
    fill: {
      borderRadius: radius.step,
    },
    held: {
      opacity: HELD_OPACITY,
    },
    keys: {
      flexDirection: 'row',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    keysGutter: {
      width: STEP_LABEL_WIDTH,
    },
    key: {
      height: KEY_HEIGHT,
      marginHorizontal: KEY_GAP,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: spacing.xs,
      borderRadius: radius.step,
      borderWidth: 1,
      borderColor: colors.outline,
      backgroundColor: colors.pianoWhiteKey,
    },
    rootKey: {
      borderColor: colors.accent,
      borderWidth: 2,
    },
    keyDown: {
      backgroundColor: colors.pianoBlackKey,
    },
    keyName: {
      ...typography.caption,
      color: colors.pianoKeyName,
    },
  }),
);
