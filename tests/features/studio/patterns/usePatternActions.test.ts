import { describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import { requirePatternName } from '@/domain/song/ids';
import { PATTERNS_FULL, usePatternActions } from '@/features/studio/patterns/usePatternActions';
import type { SongEditor } from '@/features/studio/useSongEditor';

type PatternEditor = Pick<SongEditor, 'addPattern' | 'duplicatePattern' | 'renamePattern'>;

const VERSE = requirePatternName('verse');

const renderActions = async (overrides: Partial<PatternEditor> = {}) => {
  const editor: PatternEditor = {
    addPattern: () => true,
    duplicatePattern: () => true,
    renamePattern: () => 'renamed',
    ...overrides,
  };
  const notice = { tell: jest.fn(), clear: jest.fn() };
  const view = await renderHook(() => usePatternActions({ editor, notice }));
  return { ...view, ...notice };
};

describe('usePatternActions', () => {
  it('clears the last notice when a pattern is added or duplicated', async () => {
    const { result, tell, clear } = await renderActions();
    result.current.add();
    result.current.duplicate();
    expect(clear).toHaveBeenCalledTimes(2);
    expect(tell).not.toHaveBeenCalled();
  });

  it('says why when the song has as many patterns as it can', async () => {
    const { result, tell, clear } = await renderActions({
      addPattern: () => false,
      duplicatePattern: () => false,
    });
    result.current.add();
    result.current.duplicate();
    expect(tell).toHaveBeenCalledTimes(2);
    expect(tell).toHaveBeenCalledWith(PATTERNS_FULL);
    expect(clear).not.toHaveBeenCalled();
  });

  it('answers a rename with nothing, or with why it was refused', async () => {
    const renaming = await renderActions();
    expect(renaming.result.current.rename(VERSE, 'chorus')).toBeUndefined();

    const refusing = await renderActions({ renamePattern: () => 'taken' });
    expect(refusing.result.current.rename(VERSE, 'chorus')).toBe('taken');
  });
});
