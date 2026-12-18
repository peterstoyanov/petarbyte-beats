import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { requireRecordingName } from '@/domain/song/ids';
import type { SoundFont, SoundFontPreset } from '@/domain/sounds/soundFont/readSoundFont';
import type { YourSound } from '@/domain/sounds/yourSound';
import { BringInPanel } from '@/features/studio/channel/BringInPanel';
import type { BringIn, BringInStep } from '@/features/yourSounds/useBringIn';

const preset = (name: string, program: number): SoundFontPreset => ({
  name,
  bank: 0,
  program,
  zones: [],
});

/** A General MIDI font, so its list is long enough to search. */
const FONT: SoundFont = {
  name: '',
  presets: [
    preset('Grand Piano', 0),
    preset('Bright Piano', 1),
    ...Array.from({ length: 12 }, (_, index) => preset(`Strings ${index + 1}`, index + 2)),
  ],
  instruments: [],
  samples: [],
  sampleData: { offset: 0, size: 0 },
};

const bringInAt = (state: BringInStep): BringIn => ({
  state,
  label: '',
  setLabel: jest.fn(),
  start: jest.fn(),
  chooseForm: jest.fn(),
  moveRoot: jest.fn(),
  choosePreset: jest.fn(),
  hear: jest.fn(),
  keep: jest.fn(() => Promise.resolve(undefined)),
  close: jest.fn(),
});

const renderPanel = (state: BringInStep, isFormFixed = false) => {
  const bringIn = bringInAt(state);
  const onKept = jest.fn();
  return render(<BringInPanel bringIn={bringIn} isFormFixed={isFormFixed} onKept={onKept} />).then(
    () => ({ bringIn, onKept }),
  );
};

describe('BringInPanel', () => {
  it('says what it is doing while it reads the file and while it keeps the sound', async () => {
    await renderPanel({ step: 'reading', fileName: 'Strings.sf2' });
    expect(screen.getByText('Reading Strings.sf2')).toBeOnTheScreen();
    await renderPanel({ step: 'keeping', fileName: 'Strings.sf2' });
    expect(screen.getByText('Adding it to your sounds')).toBeOnTheScreen();
  });

  it('shows nothing once closed', async () => {
    await renderPanel({ step: 'closed' });
    expect(screen.toJSON()).toBeNull();
  });

  it('finds an instrument in a long list by its name, and plays it from its row', async () => {
    const { bringIn } = await renderPanel({
      step: 'soundFont',
      fileName: 'General.sf2',
      font: FONT,
      preset: undefined,
    });
    // The font has no name of its own, so the file's is shown.
    expect(screen.getByText('General.sf2')).toBeOnTheScreen();
    expect(screen.getByText('14 instruments. Pick one to keep.')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Find an instrument'), ' piano ');
    expect(screen.getByRole('button', { name: /^Bright Piano/ })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Strings 1/ })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Hear Grand Piano' }));
    expect(bringIn.hear).toHaveBeenCalledWith(FONT.presets[0]);
  });

  it('keeps the sound and hands it on once it is kept', async () => {
    const bringIn = bringInAt({
      step: 'soundFont',
      fileName: 'General.sf2',
      font: FONT,
      preset: FONT.presets[0],
    });
    const sound: YourSound = {
      form: 'instrument',
      name: requireRecordingName('grand-piano'),
      releaseSeconds: 1,
    };
    const onKept = jest.fn();
    await render(
      <BringInPanel
        bringIn={{ ...bringIn, keep: () => Promise.resolve(sound) }}
        isFormFixed={false}
        onKept={onKept}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Add to your sounds' }));
    expect(onKept).toHaveBeenCalledWith(sound);
  });

  it('offers another file when one could not be brought in', async () => {
    const { bringIn } = await renderPanel({ step: 'failed', message: 'This file is silent.' });
    expect(screen.getByText('This file is silent.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pick another file' }));
    expect(bringIn.start).toHaveBeenCalled();
  });

  it('moves the root key down, and asks no form when the channel decides it', async () => {
    const { bringIn } = await renderPanel(
      {
        step: 'sound',
        fileName: 'knock.wav',
        brought: {
          kind: 'sound',
          hit: { samples: new Float32Array(10), sampleRate: 44_100 },
          note: { samples: new Float32Array(10), sampleRate: 44_100 },
          waveform: [0.2, 0.8],
          root: undefined,
          suggested: 'hit',
        },
        form: 'instrument',
        rootKey: 60,
      },
      true,
    );
    expect(screen.queryByRole('radiogroup', { name: 'Keep it as' })).not.toBeOnTheScreen();
    expect(screen.getByText(/No clear pitch was heard/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'A semitone lower' }));
    expect(bringIn.moveRoot).toHaveBeenCalledWith(-1);
  });
});
