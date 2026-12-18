import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import type { Take } from '@/domain/recording/shapeTake';
import { requireRecordingName } from '@/domain/song/ids';
import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import type { SoundFontPreset } from '@/domain/sounds/soundFont/readSoundFont';
import type { YourSound } from '@/domain/sounds/yourSound';
import { useBringIn } from '@/features/yourSounds/useBringIn';
import type { PickedFile } from '@/platform/pickFile';
import { fileInstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore } from '@/storage/recordingFiles';

import { pianoBytes } from '../../domain/sounds/soundFont/piano';
import { clearDocuments, documents } from '../../support/memoryDocuments';
import { whistle } from '../../support/sounds';

jest.mock('expo-file-system', () => jest.requireActual('../../support/memoryDocuments'));

afterEach(() => {
  clearDocuments();
  jest.restoreAllMocks();
});

const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <PlayerProvider>{children}</PlayerProvider>
);

const A_NOTE = whistle([{ hz: 440, seconds: 1 }]);
const NOT_A_FONT = new TextEncoder().encode('ID3 an mp3 file, so to speak');

const pickedFile = (name: string, bytes: Uint8Array) => {
  const discard = jest.fn();
  const file: PickedFile = { ...memorySource(bytes), name, uri: `file:///${name}`, discard };
  return { file, discard };
};

type Picking = {
  readonly name?: string;
  readonly bytes?: Uint8Array;
  readonly decode?: (uri: string) => Promise<Take>;
  readonly form?: YourSound['form'];
};

const renderBringIn = async ({
  name = 'Whistle.wav',
  bytes = NOT_A_FONT,
  decode = () => Promise.resolve(A_NOTE),
  form,
}: Picking = {}) => {
  const { file, discard } = pickedFile(name, bytes);
  const view = await renderHook(
    () =>
      useBringIn({
        form,
        pick: () => Promise.resolve(file),
        decode,
        recordings: fileRecordingStore,
        instruments: fileInstrumentStore,
      }),
    { wrapper: Wrapper },
  );
  await act(async () => view.result.current.start());
  return { ...view, discard };
};

describe('useBringIn', () => {
  it('reads a sound, names it after its file and suggests how to keep it', async () => {
    const { result } = await renderBringIn();
    expect(result.current.state).toMatchObject({
      step: 'sound',
      fileName: 'Whistle.wav',
      form: 'instrument',
      rootKey: 69,
    });
    expect(result.current.label).toBe('Whistle');
  });

  it('keeps to the form a channel needs', async () => {
    const { result } = await renderBringIn({ form: 'hit' });
    expect(result.current.state).toMatchObject({ step: 'sound', form: 'hit' });
  });

  it('lets the form and the root key be changed, the key within the keyboard', async () => {
    const { result } = await renderBringIn();
    await act(async () => {
      result.current.chooseForm('hit');
      result.current.moveRoot(100);
    });
    expect(result.current.state).toMatchObject({ form: 'hit', rootKey: 127 });
  });

  it('plays the sound as it would be kept', async () => {
    const audition = jest.spyOn(SongPlayer.prototype, 'auditionInstrument').mockResolvedValue();
    const { result } = await renderBringIn();
    await act(async () => result.current.hear());
    expect(audition).toHaveBeenCalledWith(
      expect.objectContaining({
        notes: expect.arrayContaining([{ midi: 81, delaySeconds: expect.closeTo(0.42) }]),
      }),
    );

    await act(async () => result.current.chooseForm('hit'));
    await act(async () => result.current.hear());
    expect(audition).toHaveBeenLastCalledWith(
      expect.objectContaining({ notes: [expect.objectContaining({ midi: 60 })] }),
    );
  });

  it('keeps it by the name typed, lets go of the file and closes', async () => {
    const forget = jest.spyOn(SongPlayer.prototype, 'forgetRecording');
    const { result, discard } = await renderBringIn();
    await act(async () => result.current.setLabel('My Whistle'));
    let kept: YourSound | undefined;
    await act(async () => {
      kept = await result.current.keep();
    });
    expect(kept).toEqual({ form: 'instrument', name: 'my-whistle', releaseSeconds: 0.3 });
    expect(forget).toHaveBeenCalledWith(requireRecordingName('my-whistle'));
    expect(discard).toHaveBeenCalled();
    expect(result.current.state).toEqual({ step: 'closed' });
  });

  it('keeps a hit among the recordings, never by a name taken', async () => {
    // A hit kept before, by the name this one would take.
    await fileRecordingStore.save(requireRecordingName('whistle'), A_NOTE);
    const { result } = await renderBringIn({ form: 'hit' });
    let kept: YourSound | undefined;
    await act(async () => {
      kept = await result.current.keep();
    });
    expect(kept).toEqual({ form: 'hit', name: 'whistle-2' });
    expect(documents.has('documents/recordings/whistle-2.wav')).toBe(true);
  });

  it('lists the presets of a SoundFont, and names the sound after the one picked', async () => {
    const { result } = await renderBringIn({ name: 'Piano.sf2', bytes: pianoBytes() });
    const { state } = result.current;
    if (state.step !== 'soundFont') throw new Error('A SoundFont is read.');
    const grand = state.font.presets[0];
    if (grand === undefined) throw new Error('The font has presets.');
    await act(async () => result.current.choosePreset(grand));
    expect(result.current.state).toMatchObject({ preset: { name: 'Grand piano' } });
    expect(result.current.label).toBe('Grand piano');
  });

  it('plays a preset from the recordings it needs, and keeps it', async () => {
    const audition = jest.spyOn(SongPlayer.prototype, 'auditionInstrument').mockResolvedValue();
    const { result } = await renderBringIn({ name: 'Piano.sf2', bytes: pianoBytes() });
    const { state } = result.current;
    if (state.step !== 'soundFont') throw new Error('A SoundFont is read.');
    const grand: SoundFontPreset | undefined = state.font.presets[0];
    await act(async () => result.current.hear(grand));
    expect(audition).toHaveBeenCalledWith(
      expect.objectContaining({ notes: expect.arrayContaining([{ midi: 60, delaySeconds: 0 }]) }),
    );
    let kept: YourSound | undefined;
    await act(async () => {
      kept = await result.current.keep();
    });
    expect(kept).toEqual({ form: 'instrument', name: 'grand-piano', releaseSeconds: 1 });
  });

  it('says why a file could not be brought in, and lets go of it', async () => {
    const { result, discard } = await renderBringIn({
      decode: () => Promise.reject(new Error('Unknown format')),
    });
    expect(result.current.state).toMatchObject({
      step: 'failed',
      message: expect.stringMatching(/not a sound the phone can play/),
    });
    expect(discard).toHaveBeenCalled();
  });

  it('keeps nothing before a preset is picked, and closes when asked', async () => {
    const { result, discard } = await renderBringIn({ name: 'Piano.sf2', bytes: pianoBytes() });
    await expect(result.current.keep()).resolves.toBeUndefined();
    await act(async () => result.current.close());
    expect(result.current.state).toEqual({ step: 'closed' });
    expect(discard).toHaveBeenCalled();
  });
});
