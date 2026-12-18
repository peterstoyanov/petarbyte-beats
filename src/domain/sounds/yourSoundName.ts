import { isTakeName } from '@/domain/recording/guidedTakes';
import { parseRecordingName, type RecordingName } from '@/domain/song/ids';

const LONGEST_NAME = 32;
/** What a name made of nothing usable starts from, as for a file called "123.wav". */
const FALLBACK = 'sound';

/**
 * The name a sound brought in is kept by, from the name it came with: "Warm Strings.sf2" becomes
 * "warm-strings". It is also how the code names it, so it keeps to lowercase letters, digits and
 * hyphens, never takes a name the app gives recorded takes, and never one already taken: a
 * second "warm-strings" is "warm-strings-2".
 */
export const yourSoundName = (label: string, taken: ReadonlySet<string>): RecordingName => {
  const base = slugOf(label);
  for (let number = 1; ; number++) {
    const suffix = number === 1 ? '' : `-${number}`;
    const name = parseRecordingName(`${trimmed(base, LONGEST_NAME - suffix.length)}${suffix}`);
    if (name !== undefined && !taken.has(name) && !isTakeName(name)) return name;
  }
};

/** How a sound of your own is shown: "warm-strings" as "Warm strings". */
export const yourSoundLabel = (name: RecordingName): string => {
  const words = name.replaceAll('-', ' ');
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
};

const slugOf = (label: string): string => {
  const withoutExtension = label.replace(/\.[a-z0-9]{1,5}$/i, '');
  const slug = withoutExtension
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return /^[a-z]/.test(slug) ? slug : `${FALLBACK}${slug === '' ? '' : `-${slug}`}`;
};

const trimmed = (slug: string, length: number): string => slug.slice(0, length).replace(/-+$/, '');
