import { documentFile, parseJson } from './documentFile';

/** Where the lessons done are read and written; the app uses a file, tests a stand-in. */
export type LessonsStore = {
  readonly load: () => Promise<readonly number[]>;
  readonly save: (done: readonly number[]) => Promise<void>;
};

/** The lessons done, kept as a list of their numbers in the app's own documents. */
const lessonsFile = documentFile('lessons.json');

export const fileLessonsStore: LessonsStore = {
  load: async () => {
    const text = await lessonsFile.read();
    return text === undefined ? [] : lessonsDoneIn(text);
  },
  save: (done) => lessonsFile.write(JSON.stringify(done)),
};

/** The lessons a saved file lists; anything else in it, or a file that does not read, counts for none. */
export const lessonsDoneIn = (text: string): number[] => {
  const saved = parseJson(text);
  if (!Array.isArray(saved)) return [];
  return saved.filter((lesson): lesson is number => Number.isInteger(lesson) && lesson >= 0);
};
