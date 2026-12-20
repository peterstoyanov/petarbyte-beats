import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel, nameQuiz, QUIZ_ROUNDS } from '@/domain/classics/quiz';
import { seededRandom } from '@/domain/random/seededRandom';
import { NameThatSymphony } from '@/features/classics/NameThatSymphony';

const SEED = 7;
/** The first game: the clock, and one for the first game. */
const rounds = nameQuiz(seededRandom(SEED + 1), THEMES);

const renderQuiz = async () => {
  const onOpenTheme = jest.fn<(theme: ClassicTheme) => void>();
  await render(
    <PlayerProvider>
      <NameThatSymphony onOpenTheme={onOpenTheme} />
    </PlayerProvider>,
  );
  return { onOpenTheme };
};

beforeEach(() => {
  jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
  jest.spyOn(SongPlayer.prototype, 'currentStep').mockReturnValue(undefined);
  jest.spyOn(Date, 'now').mockReturnValue(SEED);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('NameThatSymphony', () => {
  it('plays each theme and scores the symphonies picked', async () => {
    await renderQuiz();
    expect(SongPlayer.prototype.play).toHaveBeenCalled();
    expect(screen.getByText(`Round 1 of ${QUIZ_ROUNDS} · 0 right`)).toBeOnTheScreen();

    for (const [index, round] of rounds.entries()) {
      // Every other round is answered wrong.
      const choice =
        index % 2 === 0 ? round.answer : round.choices.find((each) => each !== round.answer);
      if (choice === undefined) throw new Error('A wrong choice.');
      await fireEvent.press(screen.getByRole('button', { name: choiceLabel(choice, 'en') }));
      expect(
        screen.getByText(new RegExp(index % 2 === 0 ? '^Right\\. ' : '^Not quite\\. ')),
      ).toBeOnTheScreen();
      await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    }

    expect(screen.getByRole('header')).toHaveTextContent(`5 of ${QUIZ_ROUNDS}`);
    expect(screen.getByText(/^A good start/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText(`Round 1 of ${QUIZ_ROUNDS} · 0 right`)).toBeOnTheScreen();
  });

  it('lets the theme be heard again, stopped, and learned', async () => {
    const { onOpenTheme } = await renderQuiz();
    const [round] = rounds;
    if (round === undefined) throw new Error('A round.');
    await fireEvent.press(screen.getByRole('button', { name: 'Stop the theme' }));
    expect(SongPlayer.prototype.stop).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Hear the theme again' }));
    await fireEvent.press(screen.getByRole('button', { name: choiceLabel(round.answer, 'en') }));
    await fireEvent.press(screen.getByRole('button', { name: 'Learn this theme' }));
    expect(onOpenTheme).toHaveBeenCalledWith(round.answer);
  });
});
