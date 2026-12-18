import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { requireRecordingName } from '@/domain/song/ids';
import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import { readSoundFont, type SoundFont } from '@/domain/sounds/soundFont/readSoundFont';
import {
  BringInError,
  keepHit,
  keepNote,
  keepPreset,
  noteInstrument,
  presetInstrument,
  presetRecordingsFor,
  readPicked,
  type SoundBroughtIn,
} from '@/features/yourSounds/bringIn';
import { fileInstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore } from '@/storage/recordingFiles';

import { pianoBytes } from '../../domain/sounds/soundFont/piano';
import { clearDocuments, documents } from '../../support/memoryDocuments';
import { silence, tick, whistle } from '../../support/sounds';

jest.mock('expo-file-system', () => jest.requireActual('../../support/memoryDocuments'));

afterEach(clearDocuments);

const picked = (bytes: Uint8Array, name = 'file') => ({
  ...memorySource(bytes),
  name,
  uri: `file:///${name}`,
});

const A_NOTE = whistle([{ hz: 440, seconds: 1 }]);
const NOT_A_FONT = new TextEncoder().encode('ID3 an mp3 file, so to speak');

const broughtSound = async (take = A_NOTE): Promise<SoundBroughtIn> => {
  const brought = await readPicked(picked(NOT_A_FONT, 'a.wav'), () => Promise.resolve(take));
  if (brought.kind !== 'sound') throw new Error('A sound is brought in.');
  return brought;
};

const pianoFont = async () => {
  const source = memorySource(pianoBytes());
  const font = await readSoundFont(source);
  const [grand, snaps] = font.presets;
  if (grand === undefined || snaps === undefined) throw new Error('The font has presets.');
  return { source, font, grand, snaps };
};

describe('readPicked', () => {
  it('reads a SoundFont by its header, without decoding it', async () => {
    const decode = jest.fn(() => Promise.resolve(A_NOTE));
    const brought = await readPicked(picked(pianoBytes(), 'piano.sf2'), decode);
    expect(brought.kind).toBe('soundFont');
    expect(decode).not.toHaveBeenCalled();
  });

  it('suggests keeping a held note with a pitch as an instrument, at its key', async () => {
    const brought = await broughtSound();
    expect(brought).toMatchObject({ suggested: 'instrument', root: { key: 69 } });
    expect(brought.waveform).toHaveLength(48);
  });

  it('suggests keeping a short sound without a pitch as a hit', async () => {
    const brought = await broughtSound(tick());
    expect(brought.suggested).toBe('hit');
    expect(brought.root).toBeUndefined();
  });

  it('says so for a file the phone cannot play, or one that is silent', async () => {
    await expect(
      readPicked(picked(NOT_A_FONT), () => Promise.reject(new Error('Unknown format'))),
    ).rejects.toThrow(/not a sound the phone can play/);
    await expect(readPicked(picked(NOT_A_FONT), () => Promise.resolve(silence()))).rejects.toThrow(
      new BringInError('This file is silent.'),
    );
  });

  it('passes on why a SoundFont cannot be read, in words for the person', async () => {
    const cut = pianoBytes().slice(0, 40);
    await expect(readPicked(picked(cut), () => Promise.resolve(A_NOTE))).rejects.toThrow(
      new BringInError('This SoundFont is incomplete.'),
    );
  });
});

describe('keeping a sound brought in', () => {
  it('keeps it as a hit any drum can play', async () => {
    const name = requireRecordingName('door-slam');
    await expect(keepHit(fileRecordingStore, name, await broughtSound())).resolves.toEqual({
      form: 'hit',
      name,
    });
    expect(documents.has('documents/recordings/door-slam.wav')).toBe(true);
  });

  it('keeps it as an instrument, in tune at the key heard', async () => {
    const name = requireRecordingName('whistle');
    const brought = await broughtSound(whistle([{ hz: 445, seconds: 1 }]));
    const kept = await keepNote(fileInstrumentStore, name, brought, 69);
    expect(kept).toEqual({ form: 'instrument', name, releaseSeconds: 0.3 });
    const instrument = await fileInstrumentStore.read(name);
    expect(instrument?.zones[0]?.rootKey).toBe(69);
    expect(instrument?.zones[0]?.cents).toBeLessThan(0);
  });

  it('plays it at its own pitch on another key, untuned, when that key is picked', async () => {
    const brought = await broughtSound(whistle([{ hz: 445, seconds: 1 }]));
    expect(noteInstrument(brought, 60).zones[0]).toMatchObject({ rootKey: 60, cents: 0 });
  });
});

describe('keeping a preset of a SoundFont', () => {
  it('copies its recordings out of the file into an instrument of your own', async () => {
    const { source, font, grand } = await pianoFont();
    const name = requireRecordingName('grand-piano');
    const kept = await keepPreset(fileInstrumentStore, name, source, font, grand);
    expect(kept).toEqual({ form: 'instrument', name, releaseSeconds: 1 });
    expect(documents.has('documents/instruments/grand-piano/0.wav')).toBe(true);
    expect(documents.has('documents/instruments/grand-piano/1.wav')).toBe(true);
    await expect(fileInstrumentStore.read(name)).resolves.toMatchObject({ releaseSeconds: 1 });
  });

  it('reads only the recordings a phrase needs, to hear it at once', async () => {
    const { source, font, grand } = await pianoFont();
    const made = presetInstrument(font, grand);
    const recordings = await presetRecordingsFor(source, font, made, [48, 52], 0.8);
    expect([...recordings.keys()]).toEqual(['0.wav']);
    expect(recordings.get('0.wav')?.samples).toHaveLength(64);
  });

  it('turns down a preset with nothing to play, or too large for a phone', async () => {
    const { font } = await pianoFont();
    expect(() => presetInstrument(font, { name: 'Empty', bank: 0, program: 9, zones: [] })).toThrow(
      new BringInError('"Empty" has no recordings to play.'),
    );
    const huge: SoundFont = {
      ...font,
      samples: font.samples.map((sample) => ({ ...sample, end: sample.start + 60_000_000 })),
    };
    const [grand] = huge.presets;
    if (grand === undefined) throw new Error('The font has presets.');
    expect(() => presetInstrument(huge, grand)).toThrow(/too large for a phone/);
  });
});
