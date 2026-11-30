import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
  type ComposedGesture,
} from 'react-native-gesture-handler';

import type { MidiNote } from '@/domain/music/notes';
import type { Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';

import {
  beginDrag,
  finishDrag,
  tapEdit,
  updateDrag,
  type RollContext,
  type RollDrag,
  type RollEdit,
} from './rollDrag';
import { touchAt, type RollTouch } from './rollLayout';

/** How long a finger rests before a drag begins; moving sooner scrolls the roll instead. */
export const LONG_PRESS_MS = 300;
/** The notes of a drawn chord sound one after another, this far apart, as in the web studio. */
const CHORD_STRUM_MS = 12;

type Hear = (midi: MidiNote, velocity: number) => void;

type RollGestureSpec = {
  readonly context: RollContext;
  readonly onEdit: (edit: RollEdit) => void;
  readonly onHear: Hear;
  /** Told the length of notes a drag left, so the next drawn note is as long. */
  readonly onLengthUsed: (length: Steps) => void;
};

type RollGestures = {
  readonly gesture: ComposedGesture;
  /** The notes to show: during a drag, its preview in place of the notes it began with. */
  readonly shownNotes: readonly Note[];
};

/** A drag, the notes it began on, and the cell the finger was last in. */
type ActiveDrag = {
  readonly drag: RollDrag;
  /** A drag belongs to these notes: if the roll shows others, as when a song moves to the next
   * pattern, it is dropped rather than put down in the wrong place. */
  readonly notes: readonly Note[];
  readonly cell: Pick<RollTouch, 'step' | 'midi'>;
};

/**
 * The piano roll's gestures: a tap draws or removes, and a long press begins a drag that moves,
 * stretches, or draws and stretches, as a click and a drag do in the web studio. A plain swipe is
 * left to the scroll views, so the roll scrolls. Notes sound as they are drawn, grabbed or moved
 * to another pitch.
 */
export const useRollGestures = ({
  context,
  onEdit,
  onHear,
  onLengthUsed,
}: RollGestureSpec): RollGestures => {
  const [active, setActive] = useState<ActiveDrag | undefined>(undefined);
  const latest = useRef({ context, onEdit, onHear, onLengthUsed });
  /** The drag as the gesture callbacks see it; the state above only draws it. */
  const activeRef = useRef<ActiveDrag | undefined>(undefined);
  const strum = useStrum();

  useLayoutEffect(() => {
    latest.current = { context, onEdit, onHear, onLengthUsed };
  }, [context, onEdit, onHear, onLengthUsed]);

  const show = (next: ActiveDrag | undefined) => {
    activeRef.current = next;
    setActive(next);
  };

  const tap = useTapGesture({
    testID: 'roll-tap',
    runOnJS: true,
    onActivate: ({ x, y }) => {
      const { context: now, onEdit: edit, onHear: hear } = latest.current;
      const made = tapEdit(touchAt({ x, y, ...now }), now);
      edit(made);
      strum(made.add, hear);
    },
  });

  const pan = usePanGesture({
    testID: 'roll-drag',
    runOnJS: true,
    activateAfterLongPress: LONG_PRESS_MS,
    onActivate: ({ x, y }) => {
      const { context: now, onHear: hear } = latest.current;
      const touch = touchAt({ x, y, ...now });
      const begun = beginDrag(touch, now);
      if (begun === undefined) return;
      show({ drag: begun, notes: now.notes, cell: touch });
      // A fresh drawing sounds whole; a grabbed note sounds alone.
      if (begun.before.length === 0) strum(begun.preview, hear);
      else if (begun.mode === 'move') hearFirst(begun.preview, hear);
    },
    onUpdate: ({ x, y }) => {
      const current = activeRef.current;
      if (current === undefined) return;
      const { context: now, onHear: hear } = latest.current;
      if (now.notes !== current.notes) {
        show(undefined);
        return;
      }
      const touch = touchAt({ x, y, ...now });
      // The finger moves many times within a cell; only a new cell can change the notes.
      if (touch.step === current.cell.step && touch.midi === current.cell.midi) return;
      const drag = updateDrag(current.drag, touch, now);
      if (drag.preview[0]?.midi !== current.drag.preview[0]?.midi) hearFirst(drag.preview, hear);
      show({ ...current, drag, cell: touch });
    },
    onFinalize: ({ canceled }) => {
      const finished = activeRef.current;
      if (finished === undefined) return;
      show(undefined);
      const { context: now, onEdit: edit, onLengthUsed: lengthUsed } = latest.current;
      // A drag the system took away, as by a call, or one whose notes are no longer on screen,
      // leaves the notes as they were.
      if (canceled || now.notes !== finished.notes) return;
      edit(finishDrag(finished.drag));
      const [lead] = finished.drag.preview;
      if (lead !== undefined) lengthUsed(lead.length);
    },
  });

  const gesture = useExclusiveGestures(pan, tap);

  const shownNotes = useMemo(() => {
    if (active === undefined || active.notes !== context.notes) return context.notes;
    const { before, preview } = active.drag;
    return [...context.notes.filter((note) => !before.includes(note)), ...preview];
  }, [context.notes, active]);

  return { gesture, shownNotes };
};

/** Sounds notes one after another, as a strummed chord, and stops when the roll closes. */
const useStrum = () => {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return (notes: readonly Note[], hear: Hear) => {
    notes.forEach((note, index) => {
      if (index === 0) {
        hear(note.midi, note.velocity);
        return;
      }
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        hear(note.midi, note.velocity);
      }, index * CHORD_STRUM_MS);
      timers.current.add(timer);
    });
  };
};

const hearFirst = (notes: readonly Note[], hear: Hear) => {
  const [first] = notes;
  if (first !== undefined) hear(first.midi, first.velocity);
};
