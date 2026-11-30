import type { DraftStore } from '@/storage/draftFile';

/** A draft store in memory, holding what a test saves, and optionally a draft to start with. */
export const memoryDraftStore = (initial?: string) => {
  const saved: string[] = [];
  const state = { current: initial };
  const store: DraftStore = {
    load: async () => state.current,
    save: async (code) => {
      state.current = code;
      saved.push(code);
    },
    discard: async () => {
      state.current = undefined;
    },
  };
  return { store, saved, state };
};
