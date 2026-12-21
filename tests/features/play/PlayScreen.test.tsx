import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer, type HeldNote } from '@/audio/player/songPlayer';
import type { PlayedNote } from '@/domain/play/take';
import type { InstrumentChannel } from '@/domain/song/types';
import { PlayScreen } from '@/features/play/PlayScreen';

type OpenInStudio = (channel: InstrumentChannel, notes: readonly PlayedNote[]) => void;

const renderPlay = async () => {
  const onOpenInStudio = jest.fn<OpenInStudio>();
  const onPlayAlong = jest.fn();
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <PlayScreen onOpenInStudio={onOpenInStudio} onPlayAlong={onPlayAlong} />
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
  return { onOpenInStudio, onPlayAlong };
};

/** A key tapped as a screen reader taps it: held a moment, then let go. */
const tapKey = async (name: string) => {
  await fireEvent(screen.getByLabelText(name), 'accessibilityTap');
  await act(async () => {
    jest.advanceTimersByTime(400);
  });
};

let releases: jest.Mock[] = [];

beforeEach(() => {
  jest.useFakeTimers();
  releases = [];
  jest.spyOn(SongPlayer.prototype, 'prepare').mockResolvedValue();
  jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue();
  jest.spyOn(SongPlayer.prototype, 'holdNote').mockImplementation((): HeldNote => {
    const release = jest.fn();
    releases.push(release);
    return { release };
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('PlayScreen', () => {
  it('plays a key on the piano, held until it is let go', async () => {
    await renderPlay();
    expect(SongPlayer.prototype.prepare).toHaveBeenCalled();
    await fireEvent(screen.getByLabelText('C4'), 'accessibilityTap');
    expect(SongPlayer.prototype.holdNote).toHaveBeenLastCalledWith(
      expect.objectContaining({ midi: 60, channel: expect.objectContaining({ sound: 'piano' }) }),
    );
    expect(screen.getByLabelText('C4')).toBeSelected();
    expect(releases[0]).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(400);
    });
    expect(releases[0]).toHaveBeenCalled();
    expect(screen.getByLabelText('C4')).not.toBeSelected();
  });

  it('plays the keys on another instrument once it is picked', async () => {
    await renderPlay();
    expect(screen.getByRole('button', { name: 'Instrument: Grand Piano. Change it' })).toBeTruthy();
    await fireEvent.press(screen.getByTestId('instrument-choice'));
    await fireEvent.press(screen.getByText('Violins'));
    expect(screen.getByRole('button', { name: 'Instrument: Violins. Change it' })).toBeTruthy();

    await tapKey('G4');
    expect(SongPlayer.prototype.holdNote).toHaveBeenLastCalledWith(
      expect.objectContaining({ midi: 67, channel: expect.objectContaining({ sound: 'violins' }) }),
    );
  });

  it('leads to Play along', async () => {
    const { onPlayAlong } = await renderPlay();
    await fireEvent.press(screen.getByRole('button', { name: /^Play along/ }));
    expect(onPlayAlong).toHaveBeenCalled();
  });

  it('moves the keys an octave, as far as the instrument goes', async () => {
    await renderPlay();
    expect(screen.queryByLabelText('C6')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'An octave higher' }));
    expect(screen.getByLabelText('C6')).toBeTruthy();
  });

  it('records what is played, and opens it in the studio', async () => {
    const { onOpenInStudio } = await renderPlay();
    await fireEvent.press(screen.getByRole('button', { name: 'Record what you play' }));
    expect(screen.getByText(/^Recording/)).toBeTruthy();
    await tapKey('C4');
    await tapKey('E4');
    await fireEvent.press(screen.getByRole('button', { name: 'Stop recording' }));
    expect(screen.getByText(/^2 notes/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Open in the studio' }));
    const [channel, notes] = onOpenInStudio.mock.calls[0] ?? [];
    expect(channel).toMatchObject({ sound: 'piano' });
    expect(notes?.map((note) => note.midi)).toEqual([60, 64]);
  });

  it('plays a take back through the keys', async () => {
    await renderPlay();
    await fireEvent.press(screen.getByRole('button', { name: 'Record what you play' }));
    await tapKey('D4');
    await fireEvent.press(screen.getByRole('button', { name: 'Stop recording' }));
    jest.mocked(SongPlayer.prototype.holdNote).mockClear();

    await fireEvent.press(screen.getByRole('button', { name: 'Listen to what you played' }));
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(SongPlayer.prototype.holdNote).toHaveBeenCalledWith(
      expect.objectContaining({ midi: 62 }),
    );
    expect(screen.getByRole('button', { name: 'Stop listening' })).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('button', { name: 'Listen to what you played' })).toBeTruthy();
  });

  it('says so when a take has nothing in it, and offers nothing to open', async () => {
    await renderPlay();
    await fireEvent.press(screen.getByRole('button', { name: 'Record what you play' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Stop recording' }));
    expect(screen.getByText(/Nothing was played/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Open in the studio' })).toBeNull();
  });
});
