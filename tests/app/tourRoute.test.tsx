import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import TourScreen from '@/app/tour';
import { CODE_LESSON } from '@/domain/coach/lessons';
import { TOUR_FEATURES } from '@/features/tour/tourFeatures';

const mockPush = jest.fn();

// The screens are rendered on their own: they draw no header, and moves are recorded.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

afterEach(() => {
  jest.clearAllMocks();
});

describe('the tour', () => {
  it('lays out every feature, each with its steps', async () => {
    await render(<TourScreen />);
    expect(screen.getByText('Everything we can do, one tap from trying it.')).toBeOnTheScreen();
    for (const feature of TOUR_FEATURES) {
      expect(screen.getByRole('header', { name: feature.title })).toBeOnTheScreen();
      expect(screen.getByText(feature.pitch)).toBeOnTheScreen();
    }
  });

  it('takes each Try it button to the real thing', async () => {
    await render(<TourScreen />);
    await press('Record my sounds');
    await press('Learn the classics');
    await press('Browse the songs');
    await press('Hear the orchestra');
    await press('Write a beat in code');
    expect(mockPush.mock.calls).toEqual([
      ['/record'],
      ['/classics'],
      ['/songs'],
      [{ pathname: '/studio/[id]', params: { id: 'ode-to-joy-orchestra', start: 'listen' } }],
      [{ pathname: '/studio/[id]', params: { id: 'empty', start: `lesson-${CODE_LESSON}` } }],
    ]);
  });

  it('opens the looks in a sheet of its own', async () => {
    await render(<TourScreen />);
    await press('Change the look');
    expect(screen.getByText('Modern')).toBeOnTheScreen();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
