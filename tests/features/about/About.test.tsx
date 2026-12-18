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
    await render(<About onOpenManifesto={jest.fn()} />);
    expect(screen.getByText(/by Alexander Holm/)).toBeOnTheScreen();
    expect(screen.getByText(/^Changes: One note every three semitones/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('link', { name: 'Get the Salamander Grand Piano V3' }));
    await fireEvent.press(screen.getByRole('link', { name: 'Licensed under CC BY 3.0' }));
    expect(jest.mocked(openLink).mock.calls).toEqual([
      ['https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html'],
      ['https://creativecommons.org/licenses/by/3.0/'],
    ]);
  });

  it('tells the code under MIT apart from the music under CC BY-NC 4.0', async () => {
    await render(<About onOpenManifesto={jest.fn()} />);
    await fireEvent.press(screen.getByRole('link', { name: 'Code: MIT License' }));
    await fireEvent.press(screen.getByRole('link', { name: 'Songs and sounds: CC BY-NC 4.0' }));
    expect(jest.mocked(openLink).mock.calls).toEqual([
      ['https://github.com/peterstoyanov/petarbyte-beats/blob/main/LICENSE'],
      ['https://creativecommons.org/licenses/by-nc/4.0/'],
    ]);
  });

  it('links the privacy policy, as both stores ask of the app itself', async () => {
    await render(<About onOpenManifesto={jest.fn()} />);
    expect(screen.getByRole('header', { name: 'Your privacy' })).toBeOnTheScreen();
    expect(screen.getByText('No account, no ads and no tracking.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('link', { name: 'Privacy policy' }));
    expect(jest.mocked(openLink)).toHaveBeenCalledWith(
      'https://github.com/peterstoyanov/petarbyte-beats/blob/main/PRIVACY.md',
    );
  });

  it('opens the manifesto', async () => {
    const onOpenManifesto = jest.fn();
    await render(<About onOpenManifesto={onOpenManifesto} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Why it is made: the manifesto' }));
    expect(onOpenManifesto).toHaveBeenCalled();
  });
});
