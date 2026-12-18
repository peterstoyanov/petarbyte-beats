import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, AudioContext } from 'react-native-audio-api';

import { NO_RECORDINGS, RecordingBank } from '@/audio/recordings/recordingBank';
import { requireRecordingName } from '@/domain/song/ids';
import type { DrumChannel, InstrumentChannel } from '@/domain/song/types';
import type { YourInstrument } from '@/domain/sounds/yourInstrument';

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
  const bank = new RecordingBank(context, {
    ...NO_RECORDINGS,
    hitUri: (name) => `file:///${name}.wav`,
  });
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

const STRINGS: YourInstrument = {
  zones: [
    {
      file: '0.wav',
      lowKey: 0,
      highKey: 127,
      lowVelocity: 0,
      highVelocity: 127,
      rootKey: 60,
      centsPerKey: 100,
      cents: 0,
      gain: 1,
      pan: 0,
      attackSeconds: 0,
      decaySeconds: 0,
      sustainLevel: 1,
    },
  ],
  releaseSeconds: 0.5,
};

const WITH_STRINGS = songFrom(
  'var song = new Song();',
  'var keys = song.Instrument(Instruments.ElectricPiano);',
  'var pad = song.Instrument(Instruments.Pluck);',
  'keys.Recording = "strings";',
  'pad.Recording = "gone";',
);

const instrument = (id: string): InstrumentChannel => {
  const channel = WITH_STRINGS.channels.find((candidate) => candidate.id === id);
  if (channel?.kind !== 'instrument') throw new Error(`${id} is an instrument of the song.`);
  return channel;
};

describe('RecordingBank with instruments of your own', () => {
  const bankWithStrings = () => {
    const context = new AudioContext();
    const decode = jest
      .spyOn(context, 'decodeAudioData')
      .mockResolvedValue(new AudioBuffer({ length: 44_100, sampleRate: 44_100 }));
    const bank = new RecordingBank(context, {
      ...NO_RECORDINGS,
      instrument: (name) =>
        Promise.resolve(
          name === 'strings'
            ? { instrument: STRINGS, uriOf: (file) => `file:///strings/${file}` }
            : undefined,
        ),
    });
    return { context, decode, bank };
  };

  it('decodes the recordings of an instrument the song plays, and gives the ones gone', async () => {
    const { bank, decode } = bankWithStrings();
    await expect(bank.loadFor(WITH_STRINGS)).resolves.toEqual(['gone']);
    expect(decode).toHaveBeenCalledWith('file:///strings/0.wav');
    expect(bank.canPlayNote(instrument('keys'))).toBe(true);
    expect(bank.canPlayNote(instrument('pad'))).toBe(false);
  });

  it('plays a note on it, and decodes it afresh once forgotten', async () => {
    const { bank, context, decode } = bankWithStrings();
    await bank.loadFor(WITH_STRINGS);
    const sources = jest.spyOn(context, 'createBufferSource');
    bank.playNote({
      channel: instrument('keys'),
      output: context.destination,
      midi: 72,
      time: 0,
      seconds: 0.5,
      velocity: 0.8,
    });
    expect(sources).toHaveBeenCalledTimes(1);

    bank.forget(requireRecordingName('strings'));
    expect(bank.canPlayNote(instrument('keys'))).toBe(false);
    await bank.loadFor(WITH_STRINGS);
    expect(decode).toHaveBeenCalledTimes(2);
  });

  it('plays its own instrument when a recording will not decode', async () => {
    const { bank, decode } = bankWithStrings();
    decode.mockRejectedValue(new Error('Broken.'));
    await expect(bank.loadFor(WITH_STRINGS)).resolves.toEqual(['strings', 'gone']);
  });
});
