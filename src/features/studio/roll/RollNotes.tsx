import { memo, type FC } from 'react';
import { StyleSheet, Text, View, type AccessibilityActionEvent } from 'react-native';

import type { NoteRange } from '@/domain/editing/noteDrag';
import { noteName } from '@/domain/music/notes';
import type { Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';
import { glowOf } from '@/theme/glow';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { NOTE_ACTIONS, type NoteAction } from './rollDrag';
import { ROLL_ROW_HEIGHT, rowTop } from './rollLayout';

/** A soft note is fainter: 45% at the softest, full at the loudest, as in the web studio. */
const SOFTEST_OPACITY = 0.45;
/** A note shows its name when it is at least this wide, in points. */
const NAMED_NOTE_WIDTH = 26;
const NOTE_INSET = 1;
const GHOST_OPACITY = 0.12;
const SOUNDING_BORDER_WIDTH = 2;
const SOUNDING_GLOW_RADIUS = 12;
const SOUNDING_COLOR = '#ffffff';
const ACTION_LABELS = {
  delete: 'Delete',
  higher: 'A semitone higher',
  lower: 'A semitone lower',
  longer: 'A step longer',
  shorter: 'A step shorter',
  louder: 'Louder',
  softer: 'Softer',
} as const satisfies Record<NoteAction, string>;
const ACCESSIBILITY_ACTIONS = NOTE_ACTIONS.map((name) => ({ name, label: ACTION_LABELS[name] }));

type Placement = {
  readonly range: NoteRange;
  readonly stepWidth: number;
};

type RollNotesProps = Placement & {
  readonly notes: readonly Note[];
  readonly color: string;
  /** The step playing now in this pattern, if any. */
  readonly playingStep: Steps | undefined;
  /** A screen reader's action on a note, in place of dragging it. */
  readonly onNoteAction: (note: Note, action: NoteAction) => void;
};

/** The notes of the channel in the pattern on screen. */
export const RollNotes: FC<RollNotesProps> = memo(
  ({ notes, range, stepWidth, color, playingStep, onNoteAction }) => {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {notes.map((note, index) => (
          <RollNote
            key={`${note.step}-${note.midi}-${index}`}
            note={note}
            range={range}
            stepWidth={stepWidth}
            color={color}
            isSounding={
              playingStep !== undefined &&
              playingStep >= note.step &&
              playingStep < note.step + note.length
            }
            onAction={onNoteAction}
          />
        ))}
      </View>
    );
  },
);
RollNotes.displayName = 'RollNotes';

type RollGhostsProps = Placement & {
  /** Notes of the song's other instrument channels. */
  readonly notes: readonly Note[];
};

/** The other instruments' notes, faint behind the channel's own; they do not follow the playhead. */
export const RollGhosts: FC<RollGhostsProps> = memo(({ notes, range, stepWidth }) => {
  const styles = useStyles();
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={StyleSheet.absoluteFill}
    >
      {notes
        .filter((ghost) => ghost.midi >= range.lowest && ghost.midi <= range.highest)
        .map((ghost, index) => (
          <View
            key={`ghost-${index}`}
            testID="roll-ghost"
            style={[styles.ghost, placement(ghost, range, stepWidth)]}
          />
        ))}
    </View>
  );
});
RollGhosts.displayName = 'RollGhosts';

type RollNoteProps = Placement & {
  readonly note: Note;
  readonly color: string;
  readonly isSounding: boolean;
  readonly onAction: (note: Note, action: NoteAction) => void;
};

const RollNote: FC<RollNoteProps> = memo(
  ({ note, range, stepWidth, color, isSounding, onAction }) => {
    const styles = useStyles();
    const box = placement(note, range, stepWidth);
    const onAccessibilityAction = (event: AccessibilityActionEvent) => {
      const action = NOTE_ACTIONS.find((name) => name === event.nativeEvent.actionName);
      if (action !== undefined) onAction(note, action);
    };
    return (
      <View
        testID="roll-note"
        accessible
        accessibilityLabel={`${noteName(note.midi)}, step ${note.step + 1}, ${note.length} ${note.length === 1 ? 'step' : 'steps'} long`}
        accessibilityValue={{ text: `velocity ${Math.round(note.velocity * 100)}%` }}
        accessibilityActions={ACCESSIBILITY_ACTIONS}
        onAccessibilityAction={onAccessibilityAction}
        style={[
          styles.note,
          box,
          {
            backgroundColor: color,
            opacity: SOFTEST_OPACITY + note.velocity * (1 - SOFTEST_OPACITY),
          },
          isSounding && [styles.sounding, { boxShadow: glowOf(color, SOUNDING_GLOW_RADIUS, 1) }],
        ]}
      >
        {box.width >= NAMED_NOTE_WIDTH && (
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            numberOfLines={1}
            style={styles.name}
          >
            {noteName(note.midi)}
          </Text>
        )}
      </View>
    );
  },
);
RollNote.displayName = 'RollNote';

const placement = (note: Note, range: NoteRange, stepWidth: number) => ({
  left: note.step * stepWidth + NOTE_INSET,
  top: rowTop(note.midi, range) + NOTE_INSET,
  width: note.length * stepWidth - NOTE_INSET * 2,
  height: ROLL_ROW_HEIGHT - NOTE_INSET * 2,
});

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    note: {
      position: 'absolute',
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
      borderRadius: radius.note,
      borderCurve: 'continuous',
    },
    // A note sounding now is outlined in white and glows in its color, as on the web.
    sounding: {
      borderWidth: SOUNDING_BORDER_WIDTH,
      borderColor: SOUNDING_COLOR,
    },
    ghost: {
      position: 'absolute',
      borderRadius: radius.note,
      backgroundColor: colors.label,
      opacity: GHOST_OPACITY,
    },
    name: {
      ...typography.caption,
      color: colors.onSound,
    },
  }),
);
