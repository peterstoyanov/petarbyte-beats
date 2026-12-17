import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { CodeEditor } from '@/features/studio/code/CodeEditor';

const TEXT = 'var kick = song.Drum(Drums.';

const renderEditor = async (text = TEXT, language: 'csharp' | 'python' = 'csharp') => {
  const onChange = jest.fn<(text: string) => void>();
  await render(
    <CodeEditor text={text} language={language} problem={undefined} onChange={onChange} />,
  );
  return onChange;
};

const moveCursor = (at: number) =>
  fireEvent(screen.getByTestId('code-editor'), 'selectionChange', {
    nativeEvent: { selection: { start: at, end: at } },
  });

// The test renderer's field cannot place a cursor, so the frame that would place it never runs.
beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('CodeEditor', () => {
  it('types a symbol at the cursor from the keys over the keyboard', async () => {
    const onChange = await renderEditor('ab');
    await moveCursor(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Type "' }));
    expect(onChange).toHaveBeenLastCalledWith('a"b');
  });

  it('offers the sound names after Drums. and finishes the one typed', async () => {
    const onChange = await renderEditor(`${TEXT}Ki`);
    await moveCursor(TEXT.length + 2);
    await fireEvent.press(screen.getByRole('button', { name: 'Type Kick909' }));
    expect(onChange).toHaveBeenLastCalledWith(`${TEXT}Kick909`);
  });

  it('offers no sound names away from Drums. and Instruments.', async () => {
    await renderEditor('var kick = ');
    expect(screen.queryByLabelText('Sound names')).not.toBeOnTheScreen();
  });

  it('leaves the semicolon out of the keys for Python', async () => {
    await renderEditor('kick = ', 'python');
    expect(screen.queryByRole('button', { name: 'Type ;' })).not.toBeOnTheScreen();
  });
});
