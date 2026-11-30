import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Song } from '@/domain/song/types';
import { useDraftActions } from '@/features/draft/DraftProvider';

/** Edits come in bursts, as while dragging; the draft is written once they pause, as on the web. */
export const AUTOSAVE_DELAY_MS = 300;

/**
 * Saves the song as the draft a moment after each edit, as the web studio does, and at once when
 * the studio closes or the app goes to the background with an edit still waiting, since the system
 * may end a background app before the moment is up. Opening a song saves nothing: only an edit
 * makes it the one being worked on.
 */
export const useAutosave = (song: Song): void => {
  const { saveDraft } = useDraftActions();
  const opened = useRef(song);
  /** The edit not saved yet, if any. */
  const pending = useRef<Song | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const flush = () => {
      clearTimeout(timer.current);
      const waiting = pending.current;
      pending.current = undefined;
      if (waiting !== undefined) saveDraft(writeSongCode(waiting));
    };
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });
    return () => {
      subscription.remove();
      flush();
    };
  }, [saveDraft]);

  useEffect(() => {
    if (song === opened.current) return;
    pending.current = song;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      pending.current = undefined;
      saveDraft(writeSongCode(song));
    }, AUTOSAVE_DELAY_MS);
  }, [song, saveDraft]);
};
