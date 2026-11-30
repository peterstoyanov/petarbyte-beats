import { describe, expect, it } from '@jest/globals';

import { parseKey } from '@/domain/music/scales';
import type { Note } from '@/domain/song/types';
import {
  beginDrag,
  finishDrag,
  noteActionEdit,
  tapEdit,
  updateDrag,
  type RollContext,
} from '@/features/studio/roll/rollDrag';

const note = (step: number, length: number, midi: number): Note => ({
  step,
  length,
  midi,
  velocity: 0.8,
});

const C = note(0, 2, 60);
const E = note(0, 2, 64);
const LATER = note(8, 4, 67);

const context = (overrides: Partial<RollContext> = {}): RollContext => ({
  notes: [C, E, LATER],
  draw: { shape: 'note', snapsToKey: false, key: parseKey('C major') },
  drawLength: 2,
  steps: 16,
  stepWidth: 30,
  range: { lowest: 48, highest: 84 },
  ...overrides,
});

/** A touch on a step and pitch, at the start of the step unless x says otherwise. */
const touch = (step: number, midi: number, x = step * 30 + 1) => ({ step, midi, x });

describe('tapEdit', () => {
  it('removes a tapped note, held or starting there', () => {
    expect(tapEdit(touch(1, 60), context())).toEqual({ remove: [C], add: [] });
  });

  it('removes a chord as one when drawing chords', () => {
    const chords = context({ draw: { shape: 'scale', snapsToKey: false, key: undefined } });
    expect(tapEdit(touch(0, 60), chords)).toEqual({ remove: [C, E], add: [] });
  });

  it('draws on an empty spot', () => {
    expect(tapEdit(touch(4, 62), context())).toEqual({ remove: [], add: [note(4, 2, 62)] });
  });
});

describe('dragging', () => {
  it('moves a grabbed note with the finger and puts it down as one edit', () => {
    const drag = beginDrag(touch(9, 67), context());
    expect(drag).toMatchObject({ mode: 'move', grabOffset: 1 });
    if (drag === undefined) return;

    const moved = updateDrag(drag, touch(5, 69), context());
    expect(moved.preview).toEqual([note(4, 4, 69)]);
    expect(finishDrag(moved)).toEqual({ remove: [LATER], add: [note(4, 4, 69)] });
  });

  it('stretches a note grabbed by its right edge', () => {
    // LATER ends at step 12, 360 points in; 350 is on its edge.
    const drag = beginDrag(touch(11, 67, 350), context());
    expect(drag?.mode).toBe('stretch');
    if (drag === undefined) return;
    expect(updateDrag(drag, touch(14, 50), context()).preview).toEqual([note(8, 7, 67)]);
  });

  it('draws on an empty spot and stretches what it drew', () => {
    const drag = beginDrag(touch(4, 62), context());
    expect(drag).toMatchObject({ mode: 'stretch', before: [] });
    if (drag === undefined) return;
    const stretched = updateDrag(drag, touch(7, 62), context());
    expect(finishDrag(stretched)).toEqual({ remove: [], add: [note(4, 4, 62)] });
  });

  it('snaps a moved note to the key when snapping is on', () => {
    const snapping = context({
      draw: { shape: 'note', snapsToKey: true, key: parseKey('C major') },
    });
    const drag = beginDrag(touch(8, 67), snapping);
    if (drag === undefined) throw new Error('A note should be grabbed.');
    expect(updateDrag(drag, touch(8, 68), snapping).preview[0]?.midi).toBe(67);
  });

  it('keeps the notes where they are when the instrument cannot follow', () => {
    const drag = beginDrag(touch(8, 67), context());
    if (drag === undefined) throw new Error('A note should be grabbed.');
    const higher = updateDrag(drag, touch(8, 80), context());
    expect(updateDrag(higher, touch(8, 90), context())).toBe(higher);
  });

  it('has nothing to drag where nothing can be drawn', () => {
    expect(
      beginDrag(touch(4, 62), context({ range: { lowest: 70, highest: 84 } })),
    ).toBeUndefined();
  });
});

describe('noteActionEdit', () => {
  it('removes a note', () => {
    expect(noteActionEdit(C, 'delete', context())).toEqual({ remove: [C], add: [] });
  });

  it('moves a note a semitone up or down, within the instrument', () => {
    expect(noteActionEdit(C, 'higher', context())).toEqual({ remove: [C], add: [note(0, 2, 61)] });
    expect(noteActionEdit(C, 'lower', context())).toEqual({ remove: [C], add: [note(0, 2, 59)] });
    expect(noteActionEdit(note(0, 2, 84), 'higher', context())).toBeUndefined();
  });

  it('makes a note a step longer or shorter, within the pattern and at least a step', () => {
    expect(noteActionEdit(C, 'longer', context())).toEqual({ remove: [C], add: [note(0, 3, 60)] });
    expect(noteActionEdit(C, 'shorter', context())).toEqual({ remove: [C], add: [note(0, 1, 60)] });
    expect(noteActionEdit(note(0, 1, 60), 'shorter', context())).toBeUndefined();
    expect(noteActionEdit(note(12, 4, 60), 'longer', context())).toBeUndefined();
  });

  it('plays a note 10% louder or softer, within the velocity range', () => {
    expect(noteActionEdit(C, 'louder', context())).toEqual({
      remove: [C],
      add: [{ ...C, velocity: 0.9 }],
    });
    expect(noteActionEdit(C, 'softer', context())).toEqual({
      remove: [C],
      add: [{ ...C, velocity: 0.7 }],
    });
    expect(noteActionEdit({ ...C, velocity: 1 }, 'louder', context())).toBeUndefined();
    expect(noteActionEdit({ ...C, velocity: 0.1 }, 'softer', context())).toEqual({
      remove: [{ ...C, velocity: 0.1 }],
      add: [{ ...C, velocity: 0.05 }],
    });
  });
});
