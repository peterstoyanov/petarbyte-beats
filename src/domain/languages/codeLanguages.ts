/**
 * The languages a song's code can be read and written in. C# is the one the app keeps the song
 * in, as the web studio does; the others are the same program, line for line, in their own words.
 */
export const CODE_LANGUAGES = [
  'csharp',
  'javascript',
  'typescript',
  'python',
  'java',
  'cpp',
] as const;

export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

export const DEFAULT_CODE_LANGUAGE: CodeLanguage = 'csharp';

export const isCodeLanguage = (value: unknown): value is CodeLanguage =>
  CODE_LANGUAGES.some((language) => language === value);

/** How each language is named to the person, and the file its code is saved in. */
export const LANGUAGE_DETAILS = {
  csharp: { label: 'C#', extension: 'cs' },
  javascript: { label: 'JavaScript', extension: 'js' },
  typescript: { label: 'TypeScript', extension: 'ts' },
  python: { label: 'Python', extension: 'py' },
  java: { label: 'Java', extension: 'java' },
  cpp: { label: 'C++', extension: 'cpp' },
} as const satisfies Record<CodeLanguage, { label: string; extension: string }>;

/** Every language by its name, in the order the chips offer them. */
export const CODE_LANGUAGE_LABELS = CODE_LANGUAGES.map(
  (language) => LANGUAGE_DETAILS[language].label,
);
const LABELS = CODE_LANGUAGE_LABELS;

/** Every language by name, for a sentence: `C#, JavaScript, ... or C++`. */
export const LANGUAGE_NAMES = `${LABELS.slice(0, -1).join(', ')} or ${LABELS.at(-1) ?? ''}`;

/** What starts a comment that runs to the end of the line. */
export const COMMENT_START = {
  csharp: '//',
  javascript: '//',
  typescript: '//',
  python: '#',
  java: '//',
  cpp: '//',
} as const satisfies Record<CodeLanguage, string>;
