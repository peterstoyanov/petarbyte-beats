import {
  chordMates,
  drawnNotes,
  isOnRightEdge,
  moveNotes,
  stretchNotes,
  type DrawSettings,
  type NoteRange,
} from '@/domain/editing/noteDrag';
import { noteAt } from '@/domain/editing/noteEdits';
import { snapToKey } from '@/domain/music/chords';
import { VELOCITY_RANGE, type Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';

import type { RollTouch } from './rollLayout';

/** What the roll knows when a finger touches it. */
export type RollContext = {
  /** The notes of the channel in the pattern on screen. */
  readonly notes: readonly Note[];
  readonly draw: DrawSettings;
  /** How many steps a drawn note lasts. */
  readonly drawLength: Steps;
  readonly steps: Steps;
  readonly stepWidth: number;
  readonly range: NoteRange;
};

/** A drag under way: the notes as they were when it began, and as they are now. */
export type RollDrag = {
  readonly mode: 'move' | 'stretch';
  readonly before: readonly Note[];
  readonly preview: readonly Note[];
  /** How far into the grabbed note, in steps, the finger took hold of it. */
  readonly grabOffset: Steps;
};

/** The changes a screen reader offers on a note, in place of dragging it. */
export const NOTE_ACTIONS = [
  'delete',
  'higher',
  'lower',
  'longer',
  'shorter',
  'louder',
  'softer',
] as const;
export type NoteAction = (typeof NOTE_ACTIONS)[number];

/** An edit for replaceNotes: the notes taken out and the notes put in. */
export type RollEdit = {
  readonly remove: readonly Note[];
  readonly add: readonly Note[];
};

/**
 * A tap: on a note it removes the note, with its chord when drawing chords, as a click that does
 * not move a note does in the web studio; on an empty spot it draws a note or a chord.
 */
export const tapEdit = (touch: RollTouch, context: RollContext): RollEdit => {
  const tapped = noteAt(context.notes, touch.step, touch.midi);
  if (tapped !== undefined) {
    return { remove: [tapped, ...chordMates(context.notes, tapped, context.draw.shape)], add: [] };
  }
  return { remove: [], add: drawnFor(touch, context) };
};

/**
 * A drag begins after a long press. On a note's right edge it stretches the note, elsewhere on a
 * note it moves it, with its chord when drawing chords; on an empty spot it draws and then
 * stretches what it drew, as the web studio does. Undefined when there is nothing to drag.
 */
export const beginDrag = (touch: RollTouch, context: RollContext): RollDrag | undefined => {
  const grabbed = noteAt(context.notes, touch.step, touch.midi);
  if (grabbed === undefined) {
    const drawn = drawnFor(touch, context);
    if (drawn.length === 0) return undefined;
    return { mode: 'stretch', before: [], preview: drawn, grabOffset: 0 };
  }
  const group = [grabbed, ...chordMates(context.notes, grabbed, context.draw.shape)];
  return {
    mode: isOnRightEdge(grabbed, touch.x, context.stepWidth) ? 'stretch' : 'move',
    before: group,
    preview: group,
    grabOffset: touch.step - grabbed.step,
  };
};

/** The drag with the finger at a new spot. A move the instrument cannot follow stays put. */
export const updateDrag = (drag: RollDrag, touch: RollTouch, context: RollContext): RollDrag => {
  const { steps, range, draw } = context;
  if (drag.mode === 'stretch') {
    return { ...drag, preview: stretchNotes({ group: drag.preview, step: touch.step, steps }) };
  }
  const midi = draw.snapsToKey ? snapToKey(touch.midi, draw.key) : touch.midi;
  const moved = moveNotes({
    group: drag.preview,
    step: touch.step,
    steps,
    midi,
    grabOffset: drag.grabOffset,
    range,
  });
  return moved === undefined ? drag : { ...drag, preview: moved };
};

/** The edit a finished drag makes, for replaceNotes. */
export const finishDrag = (drag: RollDrag): RollEdit => ({
  remove: drag.before,
  add: drag.preview,
});

const drawnFor = (touch: RollTouch, context: RollContext): Note[] =>
  drawnNotes({
    ...context.draw,
    step: touch.step,
    midi: touch.midi,
    length: context.drawLength,
    steps: context.steps,
    range: context.range,
  });

/**
 * The edit a screen reader's action on a note makes: remove it, move it a semitone up or down,
 * make it a step longer or shorter, or play it 10% louder or softer, in place of the velocity lane.
 * Undefined when the note cannot change that way, as at the top of the instrument's range, at a
 * single step long, or already at the loudest.
 */
export const noteActionEdit = (
  note: Note,
  action: NoteAction,
  context: RollContext,
): RollEdit | undefined => {
  const { steps, range } = context;
  const end = note.step + note.length;
  const changed = (() => {
    switch (action) {
      case 'delete':
        return [];
      case 'higher':
      case 'lower':
        return moveNotes({
          group: [note],
          step: note.step,
          steps,
          midi: note.midi + (action === 'higher' ? 1 : -1),
          grabOffset: 0,
          range,
        });
      case 'longer':
        return end >= steps ? undefined : stretchNotes({ group: [note], step: end, steps });
      case 'shorter':
        return note.length <= 1 ? undefined : stretchNotes({ group: [note], step: end - 2, steps });
      case 'louder':
      case 'softer':
        return withVelocity(note, action === 'louder' ? VELOCITY_NUDGE : -VELOCITY_NUDGE);
    }
  })();
  return changed === undefined ? undefined : { remove: [note], add: changed };
};

/** How much a screen reader's louder or softer changes a note: two steps of the velocity lane. */
const VELOCITY_NUDGE = 0.1;
const VELOCITY_STEPS = 20;

const withVelocity = (note: Note, change: number): Note[] | undefined => {
  const nudged = Math.round((note.velocity + change) * VELOCITY_STEPS) / VELOCITY_STEPS;
  const velocity = Math.min(VELOCITY_RANGE.max, Math.max(VELOCITY_RANGE.min, nudged));
  return velocity === note.velocity ? undefined : [{ ...note, velocity }];
};
