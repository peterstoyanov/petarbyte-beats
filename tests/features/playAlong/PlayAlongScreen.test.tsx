import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer, type HeldNote } from '@/audio/player/songPlayer';
import { findTheme } from '@/domain/classics/classics';
import { noteName } from '@/domain/music/notes';
import type { PlayAlongBest } from '@/domain/playAlong/bests';
import { chartOf } from '@/domain/playAlong/chart';
import type { GameScore } from '@/domain/playAlong/game';
import { PlayAlongScreen } from '@/features/playAlong/PlayAlongScreen';

/** The shortest theme: seven notes of Mozart's last finale in G minor. */
const theme = (() => {
  const found = findTheme('mozart-40-finale');
  if (found === undefined) throw new Error('No Mozart 40 finale.');
  return found;
})();

const renderGame = async (best?: PlayAlongBest) => {
  const onKeep = jest.fn<(score: GameScore) => boolean>().mockReturnValue(true);
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <PlayAlongScreen theme={theme} best={best} onKeep={onKeep} />
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
  return { onKeep };
};

/** Lets the music run on for a while, frame by frame. */
const run = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

const tapKey = async (midi: number) => {
  await fireEvent(screen.getByLabelText(noteName(midi)), 'accessibilityTap');
  await run(50);
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(SongPlayer.prototype, 'prepare').mockResolvedValue();
  jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue();
  jest
    .spyOn(SongPlayer.prototype, 'holdNote')
    .mockImplementation((): HeldNote => ({ release: jest.fn() }));
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('PlayAlongScreen', () => {
  it('asks how the music should go and how fast before it starts', async () => {
    await renderGame();
    expect(screen.getByText('Not played in time yet')).toBeTruthy();
    expect(screen.getByText(/The music stops at each note/)).toBeTruthy();
    await fireEvent.press(screen.getByText('In time'));
    expect(screen.getByText(/The orchestra plays with you/)).toBeTruthy();
    expect(screen.getByText('75%')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Instrument: Violins. Change it' })).toBeTruthy();
  });

  it('shows the best played in time', async () => {
    await renderGame({ stars: 2, accuracy: 0.9 });
    expect(screen.getByText('Best: 2 of 3 stars')).toBeTruthy();
  });

  it('counts in, then waits at each note until its key is played', async () => {
    const { onKeep } = await renderGame();
    await fireEvent.press(screen.getByRole('button', { name: 'Start playing along' }));
    await run(50);
    expect(screen.getByText(String(theme.time[0]))).toBeTruthy();
    // Long after the count-in, the music still waits at the first note.
    await run(10_000);
    expect(screen.getByText(`0/${theme.sounding.length}`)).toBeTruthy();

    for (const note of theme.sounding) {
      // The music moves on to the next note, and waits there.
      await run(2_000);
      await tapKey(note.midi);
    }
    await run(5_000);
    expect(screen.getByText('Played to the end')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play it in time' })).toBeTruthy();
    expect(onKeep).not.toHaveBeenCalled();
  });

  it('judges a key no note asks for as wrong', async () => {
    await renderGame();
    await fireEvent.press(screen.getByRole('button', { name: 'Start playing along' }));
    await run(10_000);
    const first = theme.sounding[0]?.midi ?? 0;
    await tapKey(first + 1);
    expect(screen.getByText('Wrong key')).toBeTruthy();
  });

  it('plays the theme along softly in time, and misses every note left unplayed', async () => {
    const { onKeep } = await renderGame();
    await fireEvent.press(screen.getByText('In time'));
    await fireEvent.press(screen.getByRole('button', { name: 'Start playing along' }));
    await run(30_000);
    const guided = jest
      .mocked(SongPlayer.prototype.holdNote)
      .mock.calls.filter(([spec]) => spec.channel.id === 'orchestra');
    expect(guided.map(([spec]) => spec.midi)).toEqual(theme.sounding.map((note) => note.midi));
    expect(screen.getByText('Played in time')).toBeTruthy();
    expect(screen.getByLabelText('0 percent accurate')).toBeTruthy();
    expect(onKeep).toHaveBeenCalledWith(expect.objectContaining({ miss: theme.sounding.length }));
  });

  it('stops a game and goes back to choosing', async () => {
    await renderGame();
    await fireEvent.press(screen.getByRole('button', { name: 'Start playing along' }));
    await run(100);
    await fireEvent.press(screen.getByRole('button', { name: 'Stop and go back' }));
    expect(screen.getByRole('button', { name: 'Start playing along' })).toBeTruthy();
  });

  it('stars a game played in time, and offers it again or a change', async () => {
    const { onKeep } = await renderGame();
    await fireEvent.press(screen.getByText('In time'));
    await fireEvent.press(screen.getByRole('button', { name: 'Start playing along' }));
    const chart = chartOf(theme, 0.75);
    let elapsed = 0;
    for (const note of chart.notes) {
      const due = (chart.countInBeats * chart.beatSeconds + note.start) * 1000;
      await run(due - elapsed);
      await tapKey(note.midi);
      elapsed = due + 50;
    }
    await run(5_000);
    expect(onKeep).toHaveBeenCalledWith(expect.objectContaining({ miss: 0, wrongKeys: 0 }));
    expect(screen.getByText('New best')).toBeTruthy();
    expect(screen.getByLabelText('3 of 3 stars')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByRole('button', { name: 'Stop and go back' })).toBeTruthy();
    await run(30_000);
    await fireEvent.press(screen.getByRole('button', { name: 'Change speed or mode' }));
    expect(screen.getByRole('button', { name: 'Start playing along' })).toBeTruthy();
  });

  it('lets the speed be picked', async () => {
    await renderGame();
    expect(screen.getByRole('radio', { name: '75%', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByText('100%'));
    expect(screen.getByRole('radio', { name: '100%', checked: true })).toBeTruthy();
  });
});
