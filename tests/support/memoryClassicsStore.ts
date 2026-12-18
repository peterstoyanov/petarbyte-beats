import type { ClassicsStore } from '@/storage/classicsFile';

/** A store of the classics' stars in memory, which keeps everything saved to it. */
export const memoryClassicsStore = (initial: unknown = undefined) => {
  const saved: unknown[] = [];
  const store: ClassicsStore = {
    load: async () => initial,
    save: async (progress) => {
      saved.push(progress);
    },
  };
  return { store, saved };
};
