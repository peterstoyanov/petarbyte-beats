import type { LessonsStore } from '@/storage/lessonsFile';

/** A lessons store in memory, which keeps every list saved to it. */
export const memoryLessonsStore = (initial: readonly number[] = []) => {
  const saved: (readonly number[])[] = [];
  const store: LessonsStore = {
    load: async () => initial,
    save: async (done) => {
      saved.push(done);
    },
  };
  return { store, saved };
};
