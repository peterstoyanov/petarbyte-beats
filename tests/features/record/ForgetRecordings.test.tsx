import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, type AlertButton } from 'react-native';

import { ForgetRecordings } from '@/features/record/ForgetRecordings';
import type { RecordingStore } from '@/storage/recordingFiles';

const storeThat = (removeAll: () => Promise<void>): RecordingStore => ({
  names: () => Promise.resolve(new Set()),
  save: () => Promise.resolve(),
  uriOf: () => '',
  remove: () => Promise.resolve(),
  removeAll: jest.fn(removeAll),
});

/** Presses delete, and the dialog's button the test names. */
const deleteAnd = async (answer: 'Delete' | 'Cancel') => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await fireEvent.press(screen.getByRole('button', { name: 'Delete my sounds' }));
  const buttons: AlertButton[] = alert.mock.lastCall?.[2] ?? [];
  await act(async () => buttons.find((button) => button.text === answer)?.onPress?.());
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('ForgetRecordings', () => {
  it('deletes every sound of your own once the person says so', async () => {
    const store = storeThat(() => Promise.resolve());
    const instruments = { removeAll: jest.fn(() => Promise.resolve()) };
    await render(<ForgetRecordings store={store} instruments={instruments} />);
    expect(screen.getByText(/stay on this phone/)).toBeOnTheScreen();

    await deleteAnd('Delete');
    expect(store.removeAll).toHaveBeenCalled();
    expect(instruments.removeAll).toHaveBeenCalled();
    expect(screen.getByText('Your sounds are deleted.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Delete my sounds' })).not.toBeOnTheScreen();
  });

  it('keeps them when the person cancels', async () => {
    const store = storeThat(() => Promise.resolve());
    await render(<ForgetRecordings store={store} instruments={store} />);
    await deleteAnd('Cancel');
    expect(store.removeAll).not.toHaveBeenCalled();
  });

  it('says so when they could not be deleted', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    await render(
      <ForgetRecordings
        store={storeThat(() => Promise.reject(new Error('Busy')))}
        instruments={storeThat(() => Promise.resolve())}
      />,
    );
    await deleteAnd('Delete');
    expect(screen.getByText(/could not be deleted/)).toBeOnTheScreen();
  });
});
