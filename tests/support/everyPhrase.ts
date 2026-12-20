/**
 * Every phrase of a language's words, as text: a phrase that takes numbers or names is said with
 * stand-ins, so a translation that throws or comes out empty shows up in a test.
 */
export const everyPhrase = (words: unknown, path = ''): { path: string; text: string }[] => {
  if (typeof words === 'string') return [{ path, text: words }];
  if (typeof words === 'function') {
    const text: unknown = words(3, 7, 2, 5);
    return [{ path, text: typeof text === 'string' ? text : '' }];
  }
  if (typeof words === 'object' && words !== null) {
    return Object.entries(words).flatMap(([key, value]) => everyPhrase(value, `${path}.${key}`));
  }
  return [{ path, text: '' }];
};
