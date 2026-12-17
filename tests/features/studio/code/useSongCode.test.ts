import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { fromCSharp } from '@/domain/languages/translateCode';
import type { Song } from '@/domain/song/types';
import { useSongCode } from '@/features/studio/code/useSongCode';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
);
const FASTER: Song = { ...SONG, bpm: 140 };
const TYPED = { text: '// mine\n' + writeSongCode(FASTER), lines: [] };

describe('useSongCode', () => {
  it("shows the song's code as the studio writes it, with what each line plays", async () => {
    const { result } = await renderHook(() => useSongCode(SONG, 'csharp'));
    expect(result.current.code.text).toBe(writeSongCode(SONG));
    expect(result.current.code.lines[5]).toMatchObject({ kind: 'hits', channel: 'kick' });
  });

  it('keeps the code as typed while the song is the one read from it, and writes it again after', async () => {
    const { result, rerender } = await renderHook(
      ({ song }: { song: Song }) => useSongCode(song, 'csharp'),
      {
        initialProps: { song: SONG },
      },
    );
    await act(() => result.current.keepTyped(FASTER, TYPED));
    await rerender({ song: FASTER });
    expect(result.current.code).toBe(TYPED);

    // An edit on the grid gives a new song, whose code the studio writes.
    const slower = { ...FASTER, bpm: 80 };
    await rerender({ song: slower });
    expect(result.current.code.text).toBe(writeSongCode(slower));
  });

  it('writes the code in the language chosen, and drops code typed in another', async () => {
    const { result, rerender } = await renderHook(
      ({ language }: { language: CodeLanguage }) => useSongCode(FASTER, language),
      { initialProps: { language: 'csharp' } },
    );
    await act(() => result.current.keepTyped(FASTER, TYPED));
    expect(result.current.code).toBe(TYPED);

    await rerender({ language: 'python' });
    expect(result.current.language).toBe('python');
    expect(result.current.code.text).toBe(fromCSharp(writeSongCode(FASTER), 'python'));
    expect(result.current.code.lines[5]).toMatchObject({ kind: 'hits', channel: 'kick' });
  });

  it('gives each session of editing a merging kind of its own', async () => {
    const { result } = await renderHook(() => useSongCode(SONG, 'csharp'));
    expect(result.current.nextSessionKind()).not.toBe(result.current.nextSessionKind());
  });
});
