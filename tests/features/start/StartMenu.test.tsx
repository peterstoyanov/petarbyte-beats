import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { LESSONS } from '@/domain/coach/lessons';
import { StartMenu } from '@/features/start/StartMenu';
import { PRESETS } from '@/presets/catalog';

const renderMenu = async (hasDraft: boolean) => {
  const actions = {
    onContinue: jest.fn(),
    onRecord: jest.fn(),
    onNewBeat: jest.fn(),
    onOpenSongs: jest.fn(),
    onLearn: jest.fn(),
    onChangeLook: jest.fn(),
    onOpenAbout: jest.fn(),
  };
  await render(<StartMenu hasDraft={hasDraft} {...actions} />);
  return actions;
};

/** The cards' titles, top to bottom. */
const cardTitles = () =>
  screen
    .getAllByText(/^(Your song|Your sounds|New beat|Songs|Learn)$/)
    .map((title) => title.props.children);

describe('StartMenu', () => {
  it('says what the app is', async () => {
    await renderMenu(false);
    expect(screen.getByRole('header')).toHaveTextContent(/Make a beat\./);
  });

  it('numbers its choices, a beat of your own sounds first when no song is in progress', async () => {
    await renderMenu(false);
    expect(cardTitles()).toEqual(['Your sounds', 'New beat', 'Songs', 'Learn']);
    expect(screen.getByText('01')).toBeOnTheScreen();
    expect(screen.getByText('04')).toBeOnTheScreen();
    expect(screen.queryByText('05')).not.toBeOnTheScreen();
  });

  it('puts the song in progress first', async () => {
    const { onContinue } = await renderMenu(true);
    expect(cardTitles()).toEqual(['Your song', 'Your sounds', 'New beat', 'Songs', 'Learn']);
    await fireEvent.press(screen.getByRole('button', { name: /^Your song\./ }));
    expect(onContinue).toHaveBeenCalled();
  });

  it('counts the songs and the lessons there are', async () => {
    await renderMenu(false);
    expect(screen.getByText(new RegExp(`^${PRESETS.length} beats and classics`))).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`^${LESSONS.length} lessons`))).toBeOnTheScreen();
  });

  it('answers each choice', async () => {
    const actions = await renderMenu(false);
    await fireEvent.press(screen.getByRole('button', { name: /^Your sounds\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^New beat\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Songs\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Learn\./ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change the look' }));
    await fireEvent.press(screen.getByRole('button', { name: 'About and credits' }));
    expect(actions.onRecord).toHaveBeenCalled();
    expect(actions.onNewBeat).toHaveBeenCalled();
    expect(actions.onOpenSongs).toHaveBeenCalled();
    expect(actions.onLearn).toHaveBeenCalled();
    expect(actions.onChangeLook).toHaveBeenCalled();
    expect(actions.onOpenAbout).toHaveBeenCalled();
  });
});
