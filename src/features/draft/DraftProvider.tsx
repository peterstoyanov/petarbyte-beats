import {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react';

import { reportProblem } from '@/platform/reportProblem';
import { fileDraftStore, type DraftStore } from '@/storage/draftFile';

export type DraftState =
  { readonly status: 'loading' } | { readonly status: 'ready'; readonly code: string | undefined };

export type DraftActions = {
  /** Keeps the code of the song being worked on, on screen at once and in the store soon after. */
  readonly saveDraft: (code: string) => void;
  /** Forgets the song being worked on, as when it can no longer be opened. */
  readonly discardDraft: () => void;
};

// Two contexts: the studio only saves, so a save must not redraw it through the state it changed.
const DraftStateContext = createContext<DraftState | undefined>(undefined);
const DraftActionsContext = createContext<DraftActions | undefined>(undefined);

type DraftProviderProps = PropsWithChildren<{
  /** Where the draft lives; the app's documents unless a test gives another. */
  readonly store?: DraftStore;
}>;

/**
 * The song being worked on, kept between visits as its C# code, as the web studio keeps it in the
 * browser. Loads once when the app starts. Writes go one at a time, the newest code last, so a slow
 * write cannot leave an older song on disk.
 */
export const DraftProvider: FC<DraftProviderProps> = ({ store = fileDraftStore, children }) => {
  const [draft, setDraft] = useState<DraftState>({ status: 'loading' });
  /** The writes in order: each waits for the one before it. */
  const writes = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let isCurrent = true;
    const show = (code: string | undefined) => {
      // A song saved while this loaded is newer than what was on disk.
      if (isCurrent)
        setDraft((shown) => (shown.status === 'loading' ? { status: 'ready', code } : shown));
    };
    store.load().then(show, (error: unknown) => {
      // An unreadable draft is as good as none: the start screen offers a new beat.
      reportProblem('The saved song could not be read.', error);
      show(undefined);
    });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  const actions = useMemo<DraftActions>(() => {
    const enqueue = (write: () => Promise<void>, failure: string) => {
      writes.current = writes.current.then(write).catch((error: unknown) => {
        reportProblem(failure, error);
      });
    };
    return {
      saveDraft: (code) => {
        setDraft({ status: 'ready', code });
        enqueue(() => store.save(code), 'The song could not be saved.');
      },
      discardDraft: () => {
        setDraft({ status: 'ready', code: undefined });
        enqueue(() => store.discard(), 'The saved song could not be removed.');
      },
    };
  }, [store]);

  return (
    <DraftActionsContext value={actions}>
      <DraftStateContext value={draft}>{children}</DraftStateContext>
    </DraftActionsContext>
  );
};

/** The song being worked on, for screens that show or open it. */
export const useDraftState = (): DraftState => {
  const value = use(DraftStateContext);
  if (value === undefined) throw new Error('useDraftState must be used inside a DraftProvider.');
  return value;
};

/** Saving and discarding the song being worked on; these never change, so they redraw nothing. */
export const useDraftActions = (): DraftActions => {
  const value = use(DraftActionsContext);
  if (value === undefined) throw new Error('useDraftActions must be used inside a DraftProvider.');
  return value;
};
