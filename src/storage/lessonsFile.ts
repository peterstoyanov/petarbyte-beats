import { File, Paths } from 'expo-file-system';

/** The lessons done, kept as a list of their numbers in the app's own documents. */
const LESSONS_FILE_NAME = 'lessons.json';

/** Where the lessons done are read and written; the app uses a file, tests a stand-in. */
export type LessonsStore = {
  readonly load: () => Promise<readonly number[]>;
  readonly save: (done: readonly number[]) => Promise<void>;
};

export const fileLessonsStore: LessonsStore = {
  load: async () => {
    const file = lessonsFile();
    return file.exists ? lessonsDoneIn(await file.text()) : [];
  },
  save: async (done) => {
    const file = lessonsFile();
    if (!file.exists) file.create();
    await file.write(JSON.stringify(done));
  },
};

/** The lessons a saved file lists; anything else in it, or a file that does not read, counts for none. */
export const lessonsDoneIn = (text: string): number[] => {
  const saved = parseJson(text);
  if (!Array.isArray(saved)) return [];
  return saved.filter((lesson): lesson is number => Number.isInteger(lesson) && lesson >= 0);
};

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const lessonsFile = (): File => new File(Paths.document, LESSONS_FILE_NAME);
