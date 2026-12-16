import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, AudioContext } from 'react-native-audio-api';

import { RecordingBank } from '@/audio/recordings/recordingBank';
import type { DrumChannel } from '@/domain/song/types';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var low = song.Drum(Drums.Kick808);',
  'var snap = song.Drum(Drums.Clap);',
  'var tick = song.Drum(Drums.Hat808);',
  'low.Recording = "low-1";',
  'snap.Recording = "snap-1";',
  'low.Pitch = 12;',
  'low.Decay = 0.5;',
);

const drum = (id: string): DrumChannel => {
  const channel = SONG.channels.find((candidate) => candidate.id === id);
  if (channel?.kind !== 'drum') throw new Error(`${id} is a drum of the song.`);
  return channel;
};

/** A bank whose files decode, but for those named as gone. */
const bankWith = (gone: readonly string[] = []) => {
  const context = new AudioContext();
  const decode = jest
    .spyOn(context, 'decodeAudioData')
    .mockImplementation((uri) =>
      gone.some((name) => uri === `file:///${name}.wav`)
        ? Promise.reject(new Error('The file is gone.'))
        : Promise.resolve(new AudioBuffer({ length: 44_100, sampleRate: 44_100 })),
    );
  const bank = new RecordingBank(context, (name) => `file:///${name}.wav`);
  return { context, decode, bank };
};

describe('RecordingBank', () => {
  it('decodes each recording the song plays once, and plays them in place of their drums', async () => {
    const { bank, decode } = bankWith();
    await expect(bank.loadFor(SONG)).resolves.toEqual([]);
    await bank.loadFor(SONG);
    expect(decode).toHaveBeenCalledTimes(2);
    expect(bank.canPlay(drum('low'))).toBe(true);
    expect(bank.canPlay(drum('tick'))).toBe(false);
  });

  it('gives the recordings that are gone, so their drums play instead', async () => {
    const { bank } = bankWith(['snap-1']);
    await expect(bank.loadFor(SONG)).resolves.toEqual(['snap-1']);
    expect(bank.canPlay(drum('snap'))).toBe(false);
    expect(bank.canPlay(drum('low'))).toBe(true);
  });

  it('tunes a recording by the pitch of its drum and cuts it at its decay', async () => {
    const { bank, context } = bankWith();
    await bank.loadFor(SONG);
    const source = context.createBufferSource();
    const gain = context.createGain();
    jest.spyOn(context, 'createBufferSource').mockReturnValue(source);
    jest.spyOn(context, 'createGain').mockReturnValue(gain);
    const cut = jest.spyOn(gain.gain, 'setTargetAtTime');
    const stop = jest.spyOn(source, 'stop');

    bank.play({ channel: drum('low'), output: context.destination, time: 2, velocity: 0.8 });
    // An octave up plays twice as fast: the one-second recording lasts half a second.
    expect(source.playbackRate.value).toBe(2);
    expect(stop).toHaveBeenCalledWith(2.5);
    // Half its decay cuts it half way through.
    expect(cut).toHaveBeenCalledWith(0, 2.25, expect.any(Number));
  });

  it('plays nothing for a drum whose recording is not decoded', () => {
    const { bank, context } = bankWith();
    const sources = jest.spyOn(context, 'createBufferSource');
    bank.play({ channel: drum('low'), output: context.destination, time: 0, velocity: 1 });
    expect(sources).not.toHaveBeenCalled();
  });
});
