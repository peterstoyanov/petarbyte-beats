import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, ScrollView } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { requireChannelId } from '@/domain/song/ids';
import type { InstrumentChannel, Song } from '@/domain/song/types';
import { stepWidth } from '@/features/studio/rack/rackLayout';
import { PianoRoll } from '@/features/studio/roll/PianoRoll';
import { ROLL_ROW_HEIGHT } from '@/features/studio/roll/rollLayout';
import {
  VELOCITY_LANE_TOP,
  VELOCITY_STALK_HEIGHT,
} from '@/features/studio/roll/velocityLaneLayout';

import { songFrom } from '../../../domain/editing/songFrom';

// The pluck plays C2 (36) to C7 (96): the top row is 96.
const SONG = songFrom(
  'var song = new Song(key: "C major");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'var pad = song.Instrument(Instruments.WarmPad);',
  'lead.Play(4, 2, "C4");',
  'pad.Play(0, 16, "E4");',
);
const SINGLE_NOTES = { shape: 'note', snapsToKey: false } as const;
const STEP = stepWidth(Dimensions.get('window').width, 16);
const TOP = 96;

const lead = (song: Song): InstrumentChannel => {
  const found = song.channels.find((channel) => channel.id === 'lead');
  if (found?.kind !== 'instrument') throw new Error('The song has an instrument called lead.');
  return found;
};
const [C4] = SONG.patterns[0].notes[requireChannelId('lead')] ?? [];

/** The middle of a step's cell on a pitch's row, in the roll's points. */
const at = (step: number, midi: number) => ({
  x: step * STEP + STEP / 2,
  y: (TOP - midi) * ROLL_ROW_HEIGHT + ROLL_ROW_HEIGHT / 2,
});

const rollOf = (
  song: Song,
  onEdit: () => void,
  onHear: () => void,
  onVelocity: () => void = () => {},
  onPressKey: () => void = () => {},
) => {
  return (
    <GestureHandlerRootView>
      <PianoRoll
        song={song}
        channel={lead(song)}
        pattern={song.patterns[0]}
        playhead={undefined}
        draw={SINGLE_NOTES}
        fixedLength={undefined}
        onEdit={onEdit}
        onHear={onHear}
        onPressKey={onPressKey}
        onVelocity={onVelocity}
      />
    </GestureHandlerRootView>
  );
};

const renderRoll = async () => {
  const onEdit = jest.fn();
  const onHear = jest.fn();
  await render(rollOf(SONG, onEdit, onHear));
  return { onEdit, onHear };
};

const tapAt = async (point: { x: number; y: number }) => {
  const tap = createGestureController('roll-tap');
  await act(() => {
    tap.begin(point);
    tap.activate(point);
    tap.end(point);
  });
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('PianoRoll', () => {
  it('draws a note where an empty spot is tapped, and plays it', async () => {
    const { onEdit, onHear } = await renderRoll();
    await tapAt(at(8, 67));

    expect(onEdit).toHaveBeenCalledWith({
      remove: [],
      add: [{ step: 8, length: 2, midi: 67, velocity: 0.8 }],
    });
    expect(onHear).toHaveBeenCalledWith(67, 0.8);
  });

  it('removes a tapped note, silently', async () => {
    const { onEdit, onHear } = await renderRoll();
    await tapAt(at(5, 60));
    expect(onEdit).toHaveBeenCalledWith({ remove: [C4], add: [] });
    expect(onHear).not.toHaveBeenCalled();
  });

  it('moves a note held and dragged, showing it as it goes, as one edit on release', async () => {
    const { onEdit, onHear } = await renderRoll();
    const drag = createGestureController('roll-drag');

    await act(() => {
      drag.begin(at(4, 60));
      drag.activate(at(4, 60));
    });
    expect(onHear).toHaveBeenLastCalledWith(60, 0.8);

    await act(() => drag.update(at(10, 62)));
    expect(onHear).toHaveBeenLastCalledWith(62, 0.8);
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.getByText('D4')).toBeOnTheScreen();

    await act(() => drag.end(at(10, 62)));
    expect(onEdit).toHaveBeenCalledWith({
      remove: [C4],
      add: [{ step: 10, length: 2, midi: 62, velocity: 0.8 }],
    });
  });

  it('leaves the notes as they were when the system cancels a drag', async () => {
    const { onEdit } = await renderRoll();
    const drag = createGestureController('roll-drag');
    await act(() => {
      drag.begin(at(4, 60));
      drag.activate(at(4, 60));
      drag.update(at(10, 62));
      drag.cancel(at(10, 62));
    });
    expect(onEdit).not.toHaveBeenCalled();
    // The preview is gone: no D4 note, and C4 is drawn where it was.
    expect(screen.queryByText('D4')).not.toBeOnTheScreen();
    expect(screen.getAllByTestId('roll-note')).toHaveLength(1);
  });

  it('draws the next note as long as the last drag left one', async () => {
    const { onEdit } = await renderRoll();
    const drag = createGestureController('roll-drag');
    await act(() => {
      drag.begin(at(0, 72));
      drag.activate(at(0, 72));
      drag.update(at(3, 72));
      drag.end(at(3, 72));
    });
    expect(onEdit).toHaveBeenLastCalledWith({
      remove: [],
      add: [{ step: 0, length: 4, midi: 72, velocity: 0.8 }],
    });

    await tapAt(at(8, 67));
    expect(onEdit).toHaveBeenLastCalledWith({
      remove: [],
      add: [{ step: 8, length: 4, midi: 67, velocity: 0.8 }],
    });
  });

  it('plays a tapped key, offering only the Cs to screen readers', async () => {
    const { onHear } = await renderRoll();
    await fireEvent.press(screen.getByLabelText('Hear C5'));
    expect(onHear).toHaveBeenCalledWith(72, 0.75);
    // C2 to C7: six Cs.
    expect(screen.getAllByLabelText(/^Hear /)).toHaveLength(6);
  });

  it('tells of a pressed key besides playing it, and of nothing drawn on the grid', async () => {
    const onPressKey = jest.fn();
    await render(rollOf(SONG, jest.fn(), jest.fn(), jest.fn(), onPressKey));
    await fireEvent.press(screen.getByLabelText('Hear C5'));
    expect(onPressKey).toHaveBeenCalledWith(72);
    await tapAt(at(8, 67));
    expect(onPressKey).toHaveBeenCalledTimes(1);
  });

  it("marks the key's root on the keys, and shows the other instruments' notes faintly", async () => {
    await renderRoll();
    // C2 to C7: six Cs.
    expect(screen.getAllByTestId('key-root')).toHaveLength(6);
    expect(screen.getAllByTestId('roll-note')).toHaveLength(1);
    // The ghosts are hidden from screen readers, so the query includes hidden elements.
    expect(screen.getAllByTestId('roll-ghost', { includeHiddenElements: true })).toHaveLength(1);
  });

  it('drops a drag when the roll shows other notes before it ends', async () => {
    const { onEdit, onHear } = await renderRoll();
    const drag = createGestureController('roll-drag');
    await act(() => {
      drag.begin(at(4, 60));
      drag.activate(at(4, 60));
    });

    // The song moves on to another pattern, with other notes, as it plays.
    const other = songFrom(
      'var song = new Song(key: "C major");',
      'var lead = song.Instrument(Instruments.Pluck);',
      'lead.Play(0, 1, "G4");',
    );
    await screen.rerender(rollOf(other, onEdit, onHear));
    await act(() => {
      drag.update(at(10, 62));
      drag.end(at(10, 62));
    });
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('puts a note held but not moved back as it was', async () => {
    const { onEdit } = await renderRoll();
    const drag = createGestureController('roll-drag');
    await act(() => {
      drag.begin(at(4, 60));
      drag.activate(at(4, 60));
      drag.update(at(4, 60));
      drag.end(at(4, 60));
    });
    expect(onEdit).toHaveBeenCalledWith({ remove: [C4], add: [C4] });
  });

  it('lets screen readers add a note and change one with its actions', async () => {
    const { onEdit, onHear } = await renderRoll();
    await fireEvent.press(screen.getByLabelText('Add a note to lead'));
    expect(onEdit).toHaveBeenLastCalledWith({
      remove: [],
      add: [{ step: 0, length: 2, midi: 60, velocity: 0.8 }],
    });

    const note = screen.getByLabelText('C4, step 5, 2 steps long');
    await fireEvent(note, 'accessibilityAction', { nativeEvent: { actionName: 'higher' } });
    expect(onEdit).toHaveBeenLastCalledWith({
      remove: [C4],
      add: [{ step: 4, length: 2, midi: 61, velocity: 0.8 }],
    });
    expect(onHear).toHaveBeenLastCalledWith(61, 0.8);

    await fireEvent(note, 'accessibilityAction', { nativeEvent: { actionName: 'delete' } });
    expect(onEdit).toHaveBeenLastCalledWith({ remove: [C4], add: [] });
  });

  it('sets velocity in the lane by tapping or dragging a stalk, once per change', async () => {
    const onVelocity = jest.fn();
    await render(rollOf(SONG, jest.fn(), jest.fn(), onVelocity));
    expect(screen.getAllByTestId('velocity-stalk', { includeHiddenElements: true })).toHaveLength(
      1,
    );

    const height = (velocity: number) => VELOCITY_LANE_TOP + (1 - velocity) * VELOCITY_STALK_HEIGHT;
    const tap = createGestureController('velocity-tap');
    await act(() => {
      const point = { x: 4 * STEP + 2, y: height(0.5) };
      tap.begin(point);
      tap.activate(point);
      tap.end(point);
    });
    expect(onVelocity).toHaveBeenLastCalledWith(4, 0.5, 1);

    const drag = createGestureController('velocity-drag');
    await act(() => {
      drag.begin({ x: 4 * STEP + 2, y: height(0.6) });
      drag.activate({ x: 4 * STEP + 2, y: height(0.6) });
      drag.update({ x: 4 * STEP + 3, y: height(0.6) });
      drag.update({ x: 4 * STEP + 3, y: height(0.9) });
      drag.end({ x: 4 * STEP + 3, y: height(0.9) });
    });
    // The drag is a second gesture, so it undoes apart from the tap.
    expect(onVelocity.mock.calls.slice(1)).toEqual([
      [4, 0.6, 2],
      [4, 0.9, 2],
    ]);
  });

  it('lets screen readers make a note louder or softer', async () => {
    const { onEdit } = await renderRoll();
    const note = screen.getByLabelText('C4, step 5, 2 steps long');
    expect(note).toHaveAccessibilityValue({ text: 'velocity 80%' });
    await fireEvent(note, 'accessibilityAction', { nativeEvent: { actionName: 'louder' } });
    expect(onEdit).toHaveBeenLastCalledWith({ remove: [C4], add: [{ ...C4, velocity: 0.9 }] });
  });

  it('scrolls the velocity lane with the roll, and the roll with the lane', async () => {
    const method: unknown = Reflect.get(Reflect.get(ScrollView, 'prototype'), 'scrollTo');
    if (!jest.isMockFunction(method)) throw new Error('ScrollView.scrollTo is not mocked.');
    method.mockClear();
    await renderRoll();

    const scrollTo = (testID: string, x: number) =>
      fireEvent.scroll(screen.getByTestId(testID), { nativeEvent: { contentOffset: { x, y: 0 } } });
    await fireEvent(screen.getByTestId('roll-steps'), 'scrollBeginDrag');
    await scrollTo('roll-steps', 100);
    await scrollTo('roll-steps', 120);
    expect(method).toHaveBeenLastCalledWith({ x: 120, animated: false });

    // The lane's late echo of an earlier place is not passed back to the roll mid-fling.
    await scrollTo('velocity-steps', 100);
    expect(method).toHaveBeenCalledTimes(2);

    await fireEvent(screen.getByTestId('velocity-steps'), 'scrollBeginDrag');
    await scrollTo('velocity-steps', 40);
    expect(method).toHaveBeenLastCalledWith({ x: 40, animated: false });
  });
});
