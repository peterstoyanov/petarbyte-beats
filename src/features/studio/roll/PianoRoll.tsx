import { memo, useCallback, useMemo, useState, type FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
// The gesture handler's scroll views work with its gestures, so scrolling does not cut a drag short.
import { GestureDetector, ScrollView } from 'react-native-gesture-handler';

import type { DrawSettings } from '@/domain/editing/noteDrag';
import type { MidiNote } from '@/domain/music/notes';
import { parseKey } from '@/domain/music/scales';
import { stepCount, type Steps } from '@/domain/song/limits';
import type { InstrumentChannel, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, soundGroup } from '@/domain/sounds/catalog';
import { useMessages } from '@/features/language/LanguageProvider';
import { stepWidth as stepWidthFor } from '@/features/studio/rack/rackLayout';
import { useStageWidth } from '@/features/studio/StageWidth';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';

import {
  noteActionEdit,
  tapEdit,
  type NoteAction,
  type RollContext,
  type RollEdit,
} from './rollDrag';
import { RollGrid } from './RollGrid';
import { RollKeys } from './RollKeys';
import { ROLL_ROW_HEIGHT } from './rollLayout';
import { ROLL_MESSAGES } from './rollMessages';
import { RollGhosts, RollNotes } from './RollNotes';
import { useCenterRoll } from './useCenterRoll';
import { useRollGestures } from './useRollGestures';
import { useSyncedScroll } from './useSyncedScroll';
import { VelocityLane } from './VelocityLane';

/** A drawn note lasts two steps until a drag leaves another length, as in the web studio. */
const FIRST_DRAW_LENGTH = 2;
const PLAYHEAD_OPACITY = 0.14;
/** A tapped key sounds as a key of the web studio's roll does. */
const KEY_VELOCITY = 0.75;
/** A screen reader adds a note at the step playing, or the first, at middle C or near it. */
const ADDED_NOTE_PITCH = 60;
/** A button screen readers find and sighted users never see: one point square, in a corner. */
const SCREEN_READER_ONLY_SIZE = 1;
const EMPTY_NOTES: readonly Note[] = [];

type PianoRollProps = {
  readonly song: Song;
  readonly channel: InstrumentChannel;
  readonly pattern: Pattern;
  readonly playhead: PlayingStep | undefined;
  /** What a tap draws, and whether notes snap to the song's key: the toolbar's Draw and Snap. */
  readonly draw: Omit<DrawSettings, 'key'>;
  /** How long drawn notes are, or undefined for as long as the last drag left one. */
  readonly fixedLength: Steps | undefined;
  readonly onEdit: (edit: RollEdit) => void;
  readonly onHear: (midi: MidiNote, velocity: number) => void;
  /** Told of a key pressed, besides hearing it, so a key can record a note. */
  readonly onPressKey: (midi: MidiNote) => void;
  /** Sets the velocity of the notes starting on a step, from the velocity lane. */
  readonly onVelocity: (step: Steps, velocity: number, gesture: number) => void;
};

/**
 * The piano roll of one instrument channel in the pattern on screen: keys to tap and hear, and a
 * grid to draw, remove, move and stretch notes on. Notes of the other instruments show faintly.
 * Screen readers add notes with a button of their own and change each note with its actions.
 * Under the roll, its velocity lane scrolls sideways with it.
 */
export const PianoRoll: FC<PianoRollProps> = memo(
  ({
    song,
    channel,
    pattern,
    playhead,
    draw,
    fixedLength,
    onEdit,
    onHear,
    onPressKey,
    onVelocity,
  }) => {
    const styles = useStyles();
    const words = useMessages(ROLL_MESSAGES);
    const theme = useTheme();
    const roomWidth = useStageWidth();
    const [lastLength, setLastLength] = useState<Steps>(FIRST_DRAW_LENGTH);
    const drawLength = fixedLength ?? lastLength;
    const { lowest, highest } = INSTRUMENTS[channel.sound];
    const range = useMemo(() => ({ lowest, highest }), [lowest, highest]);
    const songKey = useMemo(() => parseKey(song.key), [song.key]);
    const steps = stepCount(pattern.bars);
    const stepWidth = stepWidthFor(roomWidth, steps);
    const notes = pattern.notes[channel.id] ?? EMPTY_NOTES;
    const ghosts = useMemo(() => otherNotes(song, pattern, channel), [song, pattern, channel]);
    const playingStep = playhead?.patternName === pattern.name ? playhead.step : undefined;

    const context = useMemo<RollContext>(
      () => ({
        notes,
        draw: { ...draw, key: songKey },
        drawLength,
        steps,
        stepWidth,
        range,
      }),
      [notes, draw, songKey, drawLength, steps, stepWidth, range],
    );
    const { gesture, shownNotes } = useRollGestures({
      context,
      onEdit,
      onHear,
      onLengthUsed: setLastLength,
    });
    const { scrollerRef, onLayout } = useCenterRoll({
      channelId: channel.id,
      notes,
      range,
      isBass: soundGroup(channel.sound) === 'Bass',
    });

    const synced = useSyncedScroll();
    const pressKey = useCallback(
      (midi: MidiNote) => {
        onHear(midi, KEY_VELOCITY);
        onPressKey(midi);
      },
      [onHear, onPressKey],
    );

    const onNoteAction = useCallback(
      (note: Note, action: NoteAction) => {
        const edit = noteActionEdit(note, action, context);
        if (edit === undefined) return;
        onEdit(edit);
        const [changed] = edit.add;
        if (changed !== undefined && changed.midi !== note.midi) {
          onHear(changed.midi, changed.velocity);
        }
      },
      [context, onEdit, onHear],
    );

    const addNote = useCallback(() => {
      const midi = Math.min(range.highest, Math.max(range.lowest, ADDED_NOTE_PITCH));
      const edit = tapEdit({ step: playingStep ?? 0, midi, x: 0 }, context);
      onEdit(edit);
      for (const added of edit.add) onHear(added.midi, added.velocity);
    }, [context, onEdit, onHear, playingStep, range]);

    return (
      <View style={styles.roll}>
        <ScrollView ref={scrollerRef} onLayout={onLayout} style={styles.roll}>
          <View style={styles.rows}>
            <RollKeys range={range} keyRoot={songKey?.root} onPressKey={pressKey} />
            <ScrollView
              horizontal
              ref={synced.firstRef}
              testID="roll-steps"
              onScroll={synced.onFirstScroll}
              onScrollBeginDrag={synced.onFirstDragBegin}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
            >
              <GestureDetector gesture={gesture}>
                <View
                  testID="roll-grid"
                  style={{
                    width: steps * stepWidth,
                    height: (highest - lowest + 1) * ROLL_ROW_HEIGHT,
                  }}
                >
                  <RollGrid range={range} steps={steps} stepWidth={stepWidth} songKey={songKey} />
                  {/* Screen readers cannot draw with a finger: they add a note here, and each note
                    has actions to move, stretch or delete it. */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={words.addNote(channel.id)}
                    accessibilityHint={words.addNoteHint}
                    onPress={addNote}
                    style={styles.screenReaderOnly}
                  />
                  {playingStep !== undefined && (
                    <View
                      pointerEvents="none"
                      testID="roll-playhead"
                      style={[styles.playhead, { left: playingStep * stepWidth, width: stepWidth }]}
                    />
                  )}
                  <RollGhosts notes={ghosts} range={range} stepWidth={stepWidth} />
                  <RollNotes
                    notes={shownNotes}
                    range={range}
                    stepWidth={stepWidth}
                    color={soundColorIn(theme, channel.sound)}
                    playingStep={playingStep}
                    onNoteAction={onNoteAction}
                  />
                </View>
              </GestureDetector>
            </ScrollView>
          </View>
        </ScrollView>
        <VelocityLane
          notes={shownNotes}
          steps={steps}
          stepWidth={stepWidth}
          color={soundColorIn(theme, channel.sound)}
          scrollRef={synced.secondRef}
          onScroll={synced.onSecondScroll}
          onScrollBeginDrag={synced.onSecondDragBegin}
          onVelocity={onVelocity}
        />
      </View>
    );
  },
);
PianoRoll.displayName = 'PianoRoll';

/** The notes of the pattern's other instrument channels. */
const otherNotes = (song: Song, pattern: Pattern, channel: InstrumentChannel): Note[] =>
  song.channels
    .filter((other) => other.kind === 'instrument' && other.id !== channel.id)
    .flatMap((other) => pattern.notes[other.id] ?? []);

const useStyles = themedStyles(({ colors, radius }: Theme) =>
  StyleSheet.create({
    roll: {
      flex: 1,
    },
    rows: {
      flexDirection: 'row',
    },
    screenReaderOnly: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: SCREEN_READER_ONLY_SIZE,
      height: SCREEN_READER_ONLY_SIZE,
    },
    playhead: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderRadius: radius.step,
      backgroundColor: colors.accent,
      opacity: PLAYHEAD_OPACITY,
    },
  }),
);
