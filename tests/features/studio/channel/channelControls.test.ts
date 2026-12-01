import { describe, expect, it } from '@jest/globals';

import {
  channelControls,
  fractionOf,
  nudged,
  valueAlong,
  type ChannelControl,
} from '@/features/studio/channel/channelControls';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808);',
  'var keys = song.Instrument(Instruments.Vibraphone);',
);
const [KICK, KEYS] = SONG.channels;

const control = (label: string, controls: readonly ChannelControl[]): ChannelControl => {
  const found = controls.find((candidate) => candidate.label === label);
  if (found === undefined) throw new Error(`No ${label} control.`);
  return found;
};

describe('channelControls', () => {
  it("shows a drum's mixer, pitch and decay, and an instrument's mixer and release", () => {
    if (KICK === undefined || KEYS === undefined)
      throw new Error('The song should have two channels.');
    const mixer = ['Volume', 'Pan', 'Reverb', 'Delay', 'Cutoff', 'Resonance', 'Sidechain'];
    expect(channelControls(KICK).map(({ label }) => label)).toEqual([...mixer, 'Pitch', 'Decay']);
    expect(channelControls(KEYS).map(({ label }) => label)).toEqual([...mixer, 'Release']);
    // An instrument's release goes back to its sound's own.
    expect(control('Release', channelControls(KEYS)).defaultValue).toBe(1.2);
  });

  it('formats each value as the web studio does', () => {
    if (KICK === undefined || KEYS === undefined)
      throw new Error('The song should have two channels.');
    const drum = channelControls(KICK);
    expect(control('Volume', drum).format(0.8)).toBe('80%');
    expect(control('Pan', drum).format(0)).toBe('C');
    expect(control('Pan', drum).format(-0.25)).toBe('L25');
    expect(control('Cutoff', drum).format(1)).toBe('open');
    expect(control('Cutoff', drum).format(0)).toBe('120 Hz');
    expect(control('Pitch', drum).format(3)).toBe('+3 st');
    expect(control('Decay', drum).format(1.5)).toBe('1.5x');
    expect(control('Release', channelControls(KEYS)).format(0.4)).toBe('0.4 s');
  });
});

describe('moving a control', () => {
  if (KICK === undefined) throw new Error('The song should have a kick.');
  const pan = control('Pan', channelControls(KICK));
  const pitch = control('Pitch', channelControls(KICK));

  it('takes the value at a point along it, snapped to its step and kept within it', () => {
    expect(valueAlong(0.5, pan)).toBe(0);
    expect(valueAlong(0.876, pan)).toBe(0.75);
    expect(valueAlong(2, pan)).toBe(1);
    expect(valueAlong(0.51, pitch)).toBe(0);
    expect(fractionOf(-1, pan)).toBe(0);
  });

  it('nudges a fine control by 5% of its range and a stepped one by a step', () => {
    expect(nudged(0, 1, pan)).toBe(0.1);
    expect(nudged(1, 1, pan)).toBe(1);
    expect(nudged(0, -2, pitch)).toBe(-2);
  });
});
