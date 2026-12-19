import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import ManifestoScreen from '@/app/manifesto';
import { MANIFESTO_MESSAGES } from '@/features/manifesto/manifestoMessages';
import { openLink } from '@/platform/openLink';

// The screen is rendered on its own, without its header.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  Stack: { Screen: () => null },
}));
jest.mock('@/platform/openLink', () => ({
  openLink: jest.fn(async () => {}),
}));

describe('the manifesto', () => {
  it('says what the app holds to, signed by its author', async () => {
    await render(<ManifestoScreen />);
    expect(screen.getAllByRole('header')[0]).toHaveTextContent('Music and code are one craft.');
    for (const belief of MANIFESTO_MESSAGES.en.beliefs)
      expect(screen.getByText(belief.body)).toBeOnTheScreen();
    expect(screen.getByText('Petar Stoyanov')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('link', { name: 'Read the code on GitHub' }));
    expect(openLink).toHaveBeenCalledWith('https://github.com/peterstoyanov/petarbyte-beats');
  });
});
