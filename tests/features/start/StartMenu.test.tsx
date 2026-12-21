import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Text } from 'react-native';

import { THEMES } from '@/domain/classics/classics';
import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import type { MakerPath } from '@/domain/start/makerPath';
import { StartMenu } from '@/features/start/StartMenu';
import { PRESETS } from '@/presets/catalog';

const renderMenu = async ({
  path = 'music-and-code',
  hasDraft = false,
  floppy,
}: { path?: MakerPath; hasDraft?: boolean; floppy?: ReactElement } = {}) => {
  const actions = {
    onContinue: jest.fn(),
    onRecord: jest.fn(),
    onNewBeat: jest.fn(),
    onPlay: jest.fn(),
    onOpenSongs: jest.fn(),
    onLearn: jest.fn(),
    onOpenClassics: jest.fn(),
    onOpenTour: jest.fn(),
    onOpenManifesto: jest.fn(),
    onChangePath: jest.fn(),
    onChangeLook: jest.fn(),
    onChangeLanguage: jest.fn(),
    onOpenAbout: jest.fn(),
  };
  await render(
    <StartMenu
      path={path}
      hasDraft={hasDraft}
      {...actions}
      {...(floppy === undefined ? {} : { floppy })}
    />,
  );
  return actions;
};

/** The cards' titles, top to bottom. */
const cardTitles = () =>
  screen
    .getAllByText(/^(Your song|Your sounds|New beat|Play|Songs|Learn|Learn the classics)$/)
    .map((title) => title.props.children);

describe('StartMenu', () => {
  it('makes room for Floppy when he drops by', async () => {
    await renderMenu({ floppy: <Text>Hi from Floppy</Text> });
    expect(screen.getByText('Hi from Floppy')).toBeOnTheScreen();
  });

  it('plays a beat written as code under the headline', async () => {
    await renderMenu();
    expect(screen.getByLabelText(/^A beat written as code/)).toBeOnTheScreen();
  });

  it('says what the app is', async () => {
    await renderMenu();
    expect(screen.getByRole('header')).toHaveTextContent(/Make a beat\./);
  });

  it('numbers its choices in the order of the path', async () => {
    await renderMenu();
    expect(cardTitles()).toEqual([
      'New beat',
      'Play',
      'Learn the classics',
      'Songs',
      'Your sounds',
      'Learn',
    ]);
    expect(screen.getByText('01')).toBeOnTheScreen();
    expect(screen.getByText('06')).toBeOnTheScreen();
    expect(screen.queryByText('07')).not.toBeOnTheScreen();
  });

  it('leads creators with their own sounds', async () => {
    await renderMenu({ path: 'own-sounds' });
    expect(screen.getByRole('header')).toHaveTextContent(/Your sounds\./);
    expect(cardTitles()).toEqual([
      'Your sounds',
      'New beat',
      'Play',
      'Songs',
      'Learn the classics',
    ]);
  });

  it('offers those who came for code a beat to write', async () => {
    await renderMenu({ path: 'code-only' });
    expect(screen.getByRole('header')).toHaveTextContent(/Music as code\./);
    expect(cardTitles()).toEqual(['New beat', 'Songs', 'Learn', 'Learn the classics']);
    expect(screen.getByText(/^An empty song as code/)).toBeOnTheScreen();
  });

  it('puts the song in progress first', async () => {
    const { onContinue } = await renderMenu({ hasDraft: true });
    expect(cardTitles()).toEqual([
      'Your song',
      'New beat',
      'Play',
      'Learn the classics',
      'Songs',
      'Your sounds',
      'Learn',
    ]);
    await fireEvent.press(screen.getByRole('button', { name: /^Your song\./ }));
    expect(onContinue).toHaveBeenCalled();
  });

  it('counts the songs, the lessons and the themes there are', async () => {
    await renderMenu();
    expect(
      screen.getByText(
        new RegExp(`^${PRESETS.length} songs, ${GENRE_IDS.length} genres and the classics`),
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`^${LESSONS.length} lessons`))).toBeOnTheScreen();
    expect(
      screen.getByText(new RegExp(`^${THEMES.length} themes from the great symphonies`)),
    ).toBeOnTheScreen();
  });

  it('answers each choice', async () => {
    const actions = await renderMenu();
    await fireEvent.press(screen.getByRole('button', { name: /^Your sounds\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^New beat\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Songs\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Learn\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Learn the classics\./ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change what you want to make' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change the look' }));
    await fireEvent.press(screen.getByRole('button', { name: 'About and credits' }));
    expect(actions.onRecord).toHaveBeenCalled();
    expect(actions.onNewBeat).toHaveBeenCalled();
    expect(actions.onPlay).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: /^Play\./ }));
    expect(actions.onPlay).toHaveBeenCalled();
    expect(actions.onOpenSongs).toHaveBeenCalled();
    expect(actions.onLearn).toHaveBeenCalled();
    expect(actions.onOpenClassics).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: /^What it can do\./ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Manifesto\./ }));
    expect(actions.onOpenTour).toHaveBeenCalled();
    expect(actions.onOpenManifesto).toHaveBeenCalled();
    expect(actions.onChangePath).toHaveBeenCalled();
    expect(actions.onChangeLook).toHaveBeenCalled();
    expect(actions.onOpenAbout).toHaveBeenCalled();
  });
});
