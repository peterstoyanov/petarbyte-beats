import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, ScrollView } from 'react-native';

import { ChannelRack } from '@/features/studio/rack/ChannelRack';
import { stepWidth } from '@/features/studio/rack/rackLayout';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
);
const PATTERN = SONG.patterns[0];
const STEP_WIDTH = stepWidth(Dimensions.get('window').width, 16);
/** Wide enough for five steps, so step 10 is off screen at first. */
const VIEW_WIDTH = STEP_WIDTH * 5;

/** The mocked ScrollView keeps one scrollTo for every instance, on its prototype. */
const scrollTo = () => {
  const method: unknown = Reflect.get(Reflect.get(ScrollView, 'prototype'), 'scrollTo');
  if (!jest.isMockFunction(method)) throw new Error('ScrollView.scrollTo is not mocked.');
  return method;
};

const rackPlaying = (step: number | undefined) => {
  return (
    <ChannelRack
      channels={SONG.channels}
      pattern={PATTERN}
      playhead={step === undefined ? undefined : { patternName: PATTERN.name, step }}
      onTapStep={() => {}}
      onToggleMute={() => {}}
      onToggleSolo={() => {}}
      onTapName={() => {}}
      onOpenSettings={() => {}}
      onAddChannel={() => {}}
    />
  );
};

const steps = () => screen.getByTestId('steps');
const layOut = () =>
  fireEvent(steps(), 'layout', { nativeEvent: { layout: { width: VIEW_WIDTH } } });

afterEach(() => {
  scrollTo().mockClear();
});

describe('the rack following the playhead', () => {
  it('scrolls the playing step into view', async () => {
    await render(rackPlaying(undefined));
    await layOut();
    await screen.rerender(rackPlaying(10));
    expect(scrollTo()).toHaveBeenCalledWith({ x: STEP_WIDTH * 9.7, animated: false });
  });

  it('leaves a step already on screen where it is', async () => {
    await render(rackPlaying(undefined));
    await layOut();
    await screen.rerender(rackPlaying(2));
    expect(scrollTo()).not.toHaveBeenCalled();
  });

  it('waits for its first layout, when every step would look off screen', async () => {
    await render(rackPlaying(10));
    expect(scrollTo()).not.toHaveBeenCalled();
  });

  it('does not pull the steps back while the user drags them or they glide after a fling', async () => {
    await render(rackPlaying(undefined));
    await layOut();

    await fireEvent(steps(), 'scrollBeginDrag');
    await screen.rerender(rackPlaying(10));
    await fireEvent(steps(), 'scrollEndDrag');
    await fireEvent(steps(), 'momentumScrollBegin');
    await screen.rerender(rackPlaying(11));
    expect(scrollTo()).not.toHaveBeenCalled();

    await fireEvent(steps(), 'momentumScrollEnd');
    await screen.rerender(rackPlaying(12));
    expect(scrollTo()).toHaveBeenCalledTimes(1);
  });
});
