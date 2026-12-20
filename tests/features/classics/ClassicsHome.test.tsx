import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LEVELS, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel } from '@/domain/classics/quiz';
import { ClassicsHome } from '@/features/classics/ClassicsHome';
import { ClassicsProvider } from '@/features/classics/ClassicsProvider';

import { memoryClassicsStore } from '../../support/memoryClassicsStore';

const [firstLevel, secondLevel] = LEVELS;
if (firstLevel === undefined || secondLevel === undefined) throw new Error('Two levels first.');

const renderHome = async (saved: unknown = undefined) => {
  const { store } = memoryClassicsStore(saved);
  const onOpenTheme = jest.fn<(theme: ClassicTheme) => void>();
  const onOpenQuiz = jest.fn();
  await render(
    <ClassicsProvider store={store}>
      <ClassicsHome onOpenTheme={onOpenTheme} onOpenQuiz={onOpenQuiz} />
    </ClassicsProvider>,
  );
  await act(async () => {});
  return { onOpenTheme, onOpenQuiz };
};

/** Every star of the first three themes of the first level: enough to open the second. */
const threeThemesDone = Object.fromEntries(
  firstLevel.themes.slice(0, 3).map((theme) => [theme.id, ['listen', 'play', 'read', 'code']]),
);

const rowOf = (theme: ClassicTheme) =>
  screen.getByRole('button', { name: `${choiceLabel(theme, 'en')}, ${theme.movement}` });

describe('ClassicsHome', () => {
  it('counts the stars of every theme there is', async () => {
    await renderHome(threeThemesDone);
    expect(screen.getByText(`12 of ${THEMES.length * 4} stars`)).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`^${THEMES.length} themes`))).toBeOnTheScreen();
  });

  it('opens the first level, and locks the next until it has its stars', async () => {
    const { onOpenTheme } = await renderHome();
    const [first] = firstLevel.themes;
    const [locked] = secondLevel.themes;
    if (first === undefined || locked === undefined) throw new Error('Themes in each level.');
    expect(screen.getByText(`Earn 12 stars in ${firstLevel.name} to open it`)).toBeOnTheScreen();
    expect(rowOf(locked)).toBeDisabled();
    await fireEvent.press(rowOf(first));
    expect(onOpenTheme).toHaveBeenCalledWith(first);
  });

  it('opens the next level once twelve stars are earned', async () => {
    await renderHome(threeThemesDone);
    const [opened] = secondLevel.themes;
    if (opened === undefined) throw new Error('A theme in the second level.');
    expect(rowOf(opened)).toBeEnabled();
    expect(screen.queryByText(`Earn 12 stars in ${firstLevel.name} to open it`)).toBeNull();
  });

  it('starts Name that symphony', async () => {
    const { onOpenQuiz } = await renderHome();
    await fireEvent.press(screen.getByRole('button', { name: /^Name that symphony/ }));
    expect(onOpenQuiz).toHaveBeenCalled();
  });
});
