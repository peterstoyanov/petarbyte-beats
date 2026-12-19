/** The languages the app is written in: English, which every other is translated from, first. */
export const LOCALES = ['en', 'bg', 'es', 'de'] as const;

export type Locale = (typeof LOCALES)[number];

export const SOURCE_LOCALE = 'en' satisfies Locale;

/** Each language by its own name, as a person looking for theirs would read it. */
export const LOCALE_NAMES = {
  en: 'English',
  bg: 'Български',
  es: 'Español',
  de: 'Deutsch',
} as const satisfies Record<Locale, string>;

export const isLocale = (text: string): text is Locale => LOCALES.some((locale) => locale === text);

/**
 * The language to show for the languages a phone is set to, most preferred first, such as
 * ["bg-BG", "en-US"]: the first the app is written in, or English when it has none of them.
 */
export const localeFor = (preferred: readonly string[]): Locale => {
  for (const tag of preferred) {
    const language = tag.split(/[-_]/)[0]?.toLowerCase() ?? '';
    if (isLocale(language)) return language;
  }
  return SOURCE_LOCALE;
};

/**
 * The words of one part of the app in every language. English sets their shape, and each other
 * language must give every one of them, so a missing translation fails to compile rather than
 * showing English by surprise.
 */
export type Catalog<Messages> = { readonly en: Messages } & {
  readonly [L in Exclude<Locale, typeof SOURCE_LOCALE>]: NoInfer<Messages>;
};

/** Declares a catalog, checking each language against the English. */
export const defineMessages = <Messages>(catalog: Catalog<Messages>): Catalog<Messages> => catalog;

const OR = { en: 'or', bg: 'или', es: 'o', de: 'oder' } as const satisfies Record<Locale, string>;

/** Things to choose between, in a sentence: "C#, Python or Java", "C#, Python или Java". */
export const orList = (locale: Locale, items: readonly string[]): string =>
  items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} ${OR[locale]} ${items.at(-1) ?? ''}`;

/** Whether a count reads as one or as many in a language, as "1 star" and "2 stars". */
export const pluralOf = (locale: Locale, count: number): 'one' | 'other' =>
  new Intl.PluralRules(locale).select(count) === 'one' ? 'one' : 'other';
