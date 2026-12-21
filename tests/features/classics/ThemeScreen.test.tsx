import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { findTheme, type ClassicTheme } from '@/domain/classics/classics';
import { codeQuiz } from '@/domain/classics/quiz';
import { noteName } from '@/domain/music/notes';
import type { ScheduledStep } from '@/domain/playback/scheduleSteps';
import { seededRandom } from '@/domain/random/seededRandom';
import { requirePatternName } from '@/domain/song/ids';
import type { InstrumentId } from '@/domain/sounds/catalog';
import { ClassicsProvider } from '@/features/classics/ClassicsProvider';
import { ThemeScreen } from '@/features/classics/ThemeScreen';

import { memoryClassicsStore } from '../../support/memoryClassicsStore';

/** The shortest theme: seven notes of Mozart's last finale in G minor. */
const theme = (() => {
  const found = findTheme('mozart-40-finale');
  if (found === undefined) throw new Error('No Mozart 40 finale.');
  return found;
})();
const CODE_SEED = 42;

const renderTheme = async (
  onOpenInStudio = jest.fn<(opened: ClassicTheme, instrument: InstrumentId) => void>(),
  onPlayAlong = jest.fn<(opened: ClassicTheme) => void>(),
) => {
  const { store, saved } = memoryClassicsStore();
  await render(
    <PlayerProvider>
      <ClassicsProvider store={store}>
        <ThemeScreen theme={theme} onOpenInStudio={onOpenInStudio} onPlayAlong={onPlayAlong} />
      </ClassicsProvider>
    </PlayerProvider>,
  );
  await act(async () => {});
  return { saved, onOpenInStudio, onPlayAlong };
};

const stepAt = (step: number): ScheduledStep => ({
  time: 0,
  slot: 0,
  patternName: requirePatternName('part1'),
  step,
  events: [],
});

const pressKey = (midi: number) => fireEvent(screen.getByLabelText(noteName(midi)), 'pressIn');

beforeEach(() => {
  jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
  jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue();
  jest.spyOn(Date, 'now').mockReturnValue(CODE_SEED);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('ThemeScreen', () => {
  it('tells who wrote the theme, when, and its story', async () => {
    await renderTheme();
    expect(screen.getByText(/^Wolfgang Amadeus Mozart · 1756–1791$/)).toBeOnTheScreen();
    expect(screen.getByRole('header')).toHaveTextContent(/^Symphony No. 40/);
    expect(screen.getByText(theme.story)).toBeOnTheScreen();
    expect(screen.getByLabelText('0 of 4 stars')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^The theme on a staff, in G minor/)).toBeOnTheScreen();
  });

  it('earns the Listen star once the theme has played to its end', async () => {
    const currentStep = jest
      .spyOn(SongPlayer.prototype, 'currentStep')
      .mockReturnValueOnce(undefined)
      .mockReturnValueOnce(stepAt(0))
      .mockReturnValue(stepAt(10_000));
    const { saved } = await renderTheme();

    await fireEvent.press(screen.getByRole('button', { name: 'Listen to the theme' }));
    expect(SongPlayer.prototype.play).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'song' }),
    );
    await waitFor(() => expect(saved).toEqual([{ [theme.id]: ['listen'] }]));
    expect(currentStep).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Listen to the theme' })).toBeOnTheScreen();
  });

  it('stops listening when asked, without the star', async () => {
    jest.spyOn(SongPlayer.prototype, 'currentStep').mockReturnValue(stepAt(0));
    const { saved } = await renderTheme();
    await fireEvent.press(screen.getByRole('button', { name: 'Listen to the theme' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Stop the theme' }));
    expect(SongPlayer.prototype.stop).toHaveBeenCalled();
    expect(saved).toEqual([]);
  });

  it('earns the Play star when every glowing key is played', async () => {
    const { saved } = await renderTheme();
    await fireEvent.press(screen.getByRole('radio', { name: 'Play' }));
    expect(screen.getByText(/^Play the glowing key\. Note 1 of 7\.$/)).toBeOnTheScreen();

    await pressKey(60);
    for (const note of theme.sounding) await pressKey(note.midi);
    expect(SongPlayer.prototype.auditionNote).toHaveBeenCalledTimes(theme.sounding.length + 1);
    expect(screen.getByText(/The Play star is yours/)).toBeOnTheScreen();
    expect(saved).toEqual([{ [theme.id]: ['play'] }]);

    await fireEvent.press(screen.getByRole('button', { name: 'Play it again' }));
    expect(screen.getByText(/^Play the glowing key\. Note 1 of 7\.$/)).toBeOnTheScreen();
  });

  it('earns the Read star with three wrong keys or fewer', async () => {
    const { saved } = await renderTheme();
    await fireEvent.press(screen.getByRole('radio', { name: 'Read' }));
    for (let wrong = 0; wrong < 4; wrong++) await pressKey(60);
    expect(screen.getByText(/4 wrong keys so far/)).toBeOnTheScreen();
    for (const note of theme.sounding) await pressKey(note.midi);
    expect(screen.getByText(/^4 wrong keys\. 3 or fewer earns the Read star\.$/)).toBeOnTheScreen();
    expect(saved).toEqual([]);

    await fireEvent.press(screen.getByRole('button', { name: 'Play it again' }));
    await pressKey(60);
    for (const note of theme.sounding) await pressKey(note.midi);
    expect(
      screen.getByText(/^Read with 1 wrong key\. The Read star is yours\.$/),
    ).toBeOnTheScreen();
    expect(saved).toEqual([{ [theme.id]: ['read'] }]);
  });

  it('earns the Code star when every blank is filled with the lit note', async () => {
    const { saved } = await renderTheme();
    await fireEvent.press(screen.getByRole('radio', { name: 'Code' }));
    const blanks = codeQuiz(theme, seededRandom(CODE_SEED)).flatMap((line) =>
      line.blank === undefined ? [] : [line.blank],
    );
    const [firstBlank] = blanks;
    if (firstBlank === undefined) throw new Error('No blanks.');
    const wrong = firstBlank.choices.find((choice) => choice !== firstBlank.answer) ?? '';
    await fireEvent.press(screen.getByRole('button', { name: `The note ${wrong}` }));
    expect(screen.getByText(new RegExp(`Not ${wrong.replace('#', '\\#')}\\.`))).toBeOnTheScreen();

    for (const blank of blanks) {
      await fireEvent.press(screen.getByRole('button', { name: `The note ${blank.answer}` }));
    }
    expect(screen.getByText(/The Code star is yours/)).toBeOnTheScreen();
    expect(saved).toEqual([{ [theme.id]: ['code'] }]);
  });

  it('opens the theme in the studio', async () => {
    const { onOpenInStudio } = await renderTheme();
    await fireEvent.press(screen.getByRole('button', { name: 'Open it in the studio' }));
    expect(onOpenInStudio).toHaveBeenCalledWith(theme, theme.instrument);
  });

  it('opens the theme in Play along', async () => {
    const { onPlayAlong } = await renderTheme();
    await fireEvent.press(screen.getByRole('button', { name: 'Play along' }));
    expect(onPlayAlong).toHaveBeenCalledWith(theme);
  });

  it('plays the theme on another instrument, and opens it in the studio on that one', async () => {
    const { onOpenInStudio } = await renderTheme();
    expect(screen.getByRole('button', { name: 'Instrument: Violins. Change it' })).toBeTruthy();

    await fireEvent.press(screen.getByTestId('instrument-choice'));
    await fireEvent.press(screen.getByRole('button', { name: 'Hear Grand Piano' }));
    expect(SongPlayer.prototype.auditionNote).toHaveBeenLastCalledWith(
      expect.objectContaining({
        channel: expect.objectContaining({ sound: 'piano' }),
        midi: theme.sounding[0]?.midi,
      }),
    );
    await fireEvent.press(screen.getByText('Grand Piano'));
    expect(screen.queryByTestId('sound-picker')).toBeNull();
    expect(screen.getByRole('button', { name: 'Instrument: Grand Piano. Change it' })).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Listen to the theme' }));
    await waitFor(() => expect(SongPlayer.prototype.play).toHaveBeenCalled());
    const played = jest.mocked(SongPlayer.prototype.play).mock.calls.at(-1)?.[0];
    expect(played?.song.channels[0]).toMatchObject({ sound: 'piano' });

    await fireEvent.press(screen.getByRole('button', { name: 'Open it in the studio' }));
    expect(onOpenInStudio).toHaveBeenCalledWith(theme, 'piano');
  });
});
