import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { About } from '@/features/about/About';
import { openLink } from '@/platform/openLink';

jest.mock('@/platform/openLink', () => ({
  openLink: jest.fn(async () => {}),
}));

afterEach(() => {
  jest.mocked(openLink).mockClear();
});

describe('About', () => {
  it('credits the Salamander Grand Piano as CC BY 3.0 asks: the work, its author, the license and the changes', async () => {
    await render(<About />);
    expect(screen.getByText(/by Alexander Holm/)).toBeOnTheScreen();
    expect(screen.getByText(/^Changes: One note every three semitones/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('link', { name: 'Salamander Grand Piano V3' }));
    await fireEvent.press(screen.getByRole('link', { name: 'CC BY 3.0' }));
    expect(jest.mocked(openLink).mock.calls).toEqual([
      ['https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html'],
      ['https://creativecommons.org/licenses/by/3.0/'],
    ]);
  });

  it("links to the app's own code and its license", async () => {
    await render(<About />);
    await fireEvent.press(screen.getByRole('link', { name: 'MIT License' }));
    expect(openLink).toHaveBeenCalledWith(
      'https://github.com/peterstoyanov/petarbyte-beats/blob/main/LICENSE',
    );
  });

  it('stays on screen when a page cannot be opened', async () => {
    jest.mocked(openLink).mockRejectedValueOnce(new Error('No browser'));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await render(<About />);
    await fireEvent.press(screen.getByRole('link', { name: 'GitHub' }));
    expect(screen.getByRole('header', { name: 'SOUNDS' })).toBeOnTheScreen();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
