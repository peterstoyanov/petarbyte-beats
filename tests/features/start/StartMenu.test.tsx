import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import type { MakerPath } from '@/domain/start/makerPath';
import { StartMenu } from '@/features/start/StartMenu';
import { PRESETS } from '@/presets/catalog';

const renderMenu = async ({
  path = 'music-and-code',
  hasDraft = false,
}: { path?: MakerPath; hasDraft?: boolean } = {}) => {
  const actions = {
    onContinue: jest.fn(),
    onRecord: jest.fn(),
    onNewBeat: jest.fn(),
    onOpenSongs: jest.fn(),
    onLearn: jest.fn(),
    onChangePath: jest.fn(),
    onChangeLook: jest.fn(),
    onOpenAbout: jest.fn(),
  };
  await render(<StartMenu path={path} hasDraft={hasDraft} {...actions} />);
  return actions;
};

/** The cards' titles, top to bottom. */
const cardTitles = () =>
  screen
    .getAllByText(/^(Your song|Your sounds|New beat|Songs|Learn)$/)
    .map((title) => title.props.children);

describe('StartMenu', () => {
  it('says what the app is', async () => {
    await renderMenu();
    expect(screen.getByRole('header')).toHaveTextContent(/Make a beat\./);
  });

  it('numbers its choices in the order of the path', async () => {
    await renderMenu();
    expect(cardTitles()).toEqual(['New beat', 'Songs', 'Your sounds', 'Learn']);
    expect(screen.getByText('01')).toBeOnTheScreen();
    expect(screen.getByText('04')).toBeOnTheScreen();
    expect(screen.queryByText('05')).not.toBeOnTheScreen();
  });

  it('leads creators with their own sounds', async () => {
    await renderMenu({ path: 'own-sounds' });
    expect(screen.getByRole('header')).toHaveTextContent(/Your sounds\./);
    expect(cardTitles()).toEqual(['Your sounds', 'New beat', 'Songs']);
  });

  it('offers those who came for code a beat to write', async () => {
    await renderMenu({ path: 'code-only' });
    expect(screen.getByRole('header')).toHaveTextContent(/Music as code\./);
    expect(cardTitles()).toEqual(['New beat', 'Songs', 'Learn']);
    expect(screen.getByText(/^An empty song as code/)).toBeOnTheScreen();
  });

  it('puts the song in progress first', async () => {
    const { onContinue } = await renderMenu({ hasDraft: true });
    expect(cardTitles()).toEqual(['Your song', 'New beat', 'Songs', 'Your sounds', 'Learn']);
    await fireEvent.press(screen.getByRole('button', { name: /^Your song\./ }));
    expect(onContinue).toHaveBeenCalled();
  });

  it('counts the songs and the lessons there are', async () => {
    await renderMenu();
    expect(
      screen.getByText(
        new RegExp(`^${PRESETS.length} songs, ${GENRE_IDS.length} genres and the classics`),
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`^${LESSONS.length} lessons`))).toBeOnTheScreen();
  });

  it('answers each choice', async () => {
    const actions = await renderMenu();
    await fireEvent.press(screen.getByRole('button', { name: /^Your sounds\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^New beat\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Songs\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Learn\./ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change what you want to make' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change the look' }));
    await fireEvent.press(screen.getByRole('button', { name: 'About and credits' }));
    expect(actions.onRecord).toHaveBeenCalled();
    expect(actions.onNewBeat).toHaveBeenCalled();
    expect(actions.onOpenSongs).toHaveBeenCalled();
    expect(actions.onLearn).toHaveBeenCalled();
    expect(actions.onChangePath).toHaveBeenCalled();
    expect(actions.onChangeLook).toHaveBeenCalled();
    expect(actions.onOpenAbout).toHaveBeenCalled();
  });
});
