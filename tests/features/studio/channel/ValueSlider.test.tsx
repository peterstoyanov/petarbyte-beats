import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import type { ChannelSetting } from '@/domain/editing/channelSettingsEdits';
import { channelControls, type ChannelControl } from '@/features/studio/channel/channelControls';
import { ValueSlider } from '@/features/studio/channel/ValueSlider';

import { songFrom } from '../../../domain/editing/songFrom';

const WIDTH = 200;
const [KICK] = songFrom('var song = new Song();', 'var kick = song.Drum(Drums.Kick808);').channels;

const controlNamed = (label: string): ChannelControl => {
  const found =
    KICK === undefined ? undefined : channelControls(KICK).find((c) => c.label === label);
  if (found === undefined) throw new Error(`No ${label} control.`);
  return found;
};

type Changes = jest.Mock<(setting: ChannelSetting, value: number, gesture: number) => void>;

/** The gesture number of the last change. */
const gestureOf = (onChange: Changes): number => {
  const gesture = onChange.mock.lastCall?.[2];
  if (gesture === undefined) throw new Error('Nothing changed.');
  return gesture;
};

const renderSlider = async (label: string, value: number) => {
  const onChange: Changes = jest.fn();
  await render(
    <GestureHandlerRootView>
      <ValueSlider control={controlNamed(label)} value={value} color="red" onChange={onChange} />
    </GestureHandlerRootView>,
  );
  await fireEvent(screen.getByTestId(`${label}-slider`), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: WIDTH, height: 44 } },
  });
  return onChange;
};

describe('ValueSlider', () => {
  it('shows its value, and sets the value where it is tapped', async () => {
    const onChange = await renderSlider('Volume', 0.8);
    expect(screen.getByText('80%', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByRole('adjustable', { name: 'Volume' })).toHaveAccessibilityValue({
      text: '80%',
    });

    const tap = createGestureController('Volume-tap');
    await act(() => {
      tap.begin({ x: WIDTH / 4, y: 10 });
      tap.activate({ x: WIDTH / 4, y: 10 });
      tap.end({ x: WIDTH / 4, y: 10 });
    });
    expect(onChange).toHaveBeenLastCalledWith(
      { kind: 'mixer', setting: 'volume' },
      0.25,
      gestureOf(onChange),
    );
  });

  it('follows a drag as one gesture, and a double tap sets it back as another', async () => {
    const onChange = await renderSlider('Pan', 0);
    const drag = createGestureController('Pan-drag');
    await act(() => {
      drag.begin({ x: WIDTH / 2, y: 10 });
      drag.activate({ x: WIDTH * 0.75, y: 10 });
      drag.update({ x: WIDTH, y: 10 });
      drag.end({ x: WIDTH, y: 10 });
    });
    const dragGesture = gestureOf(onChange);
    expect(onChange.mock.calls.map(([, value, gesture]) => [value, gesture])).toEqual([
      [0.5, dragGesture],
      [1, dragGesture],
    ]);

    const reset = createGestureController('Pan-reset');
    await act(() => {
      reset.begin({ x: 0, y: 10 });
      reset.activate({ x: 0, y: 10 });
      reset.end({ x: 0, y: 10 });
    });
    expect(onChange).toHaveBeenLastCalledWith(
      { kind: 'mixer', setting: 'pan' },
      0,
      dragGesture + 1,
    );
  });

  it('numbers gestures across sliders, so a slider drawn again never reuses a number', async () => {
    const first = await renderSlider('Volume', 0.8);
    await fireEvent(screen.getByRole('adjustable', { name: 'Volume' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    await screen.unmount();
    const second = await renderSlider('Volume', 0.8);
    await fireEvent(screen.getByRole('adjustable', { name: 'Volume' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(gestureOf(second)).toBeGreaterThan(gestureOf(first));
  });

  it('lets screen readers nudge it and set it back', async () => {
    const onChange = await renderSlider('Pitch', 3);
    const slider = screen.getByRole('adjustable', { name: 'Pitch' });
    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).toHaveBeenLastCalledWith(
      { kind: 'drum', setting: 'pitch' },
      4,
      expect.any(Number),
    );
    const nudge = gestureOf(onChange);
    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'reset' } });
    expect(onChange).toHaveBeenLastCalledWith({ kind: 'drum', setting: 'pitch' }, 0, nudge + 1);
  });
});
