import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { PRIVACY_POLICY_URL, REPOSITORY_URL, WEB_STUDIO_URL } from '@/domain/about/credits';
import { THEMES } from '@/domain/classics/classics';
import { LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import { LANGUAGE_NAMES } from '@/domain/languages/codeLanguages';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';
import { PRESETS } from '@/presets/catalog';
import { COMPOSED_SONGS } from '@/presets/composedSongs';

import APP_CONFIG from '../../app.json';
import STORE_CONFIG from '../../store.config.json';

/**
 * The text the stores show is checked like code: against each store's limits, so an upload is
 * never refused, and against the app itself, so a number it promises is a number it has.
 */

const ROOT = join(__dirname, '..', '..');
const APPLE = STORE_CONFIG.apple.info['en-US'];
const playText = (name: string) =>
  readFileSync(join(ROOT, 'fastlane/metadata/android/en-US', `${name}.txt`), 'utf8').trimEnd();
const PLAY = {
  title: playText('title'),
  shortDescription: playText('short_description'),
  fullDescription: playText('full_description'),
};

/** What the descriptions say the app has, as the app has it. */
const FACTS = [
  `${PRESETS.length} songs`,
  `${COMPOSED_SONGS.length} composed songs`,
  `${GENRE_IDS.length} genres`,
  LANGUAGE_NAMES,
  `${Object.keys(DRUMS).length} drums`,
  `${Object.keys(INSTRUMENTS).length} instruments`,
  `${LESSONS.length} short lessons`,
  `${THEMES.length} themes from the great symphonies`,
];

const wordsOf = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/**
 * What neither store lets a listing say: another platform or store (Apple 2.3.10), another
 * company's product (Apple 5.2.1, Google's metadata policy), a price (Apple 2.3.7) or a ranking
 * (Google's metadata policy). The languages the app writes code in are named because it writes
 * them.
 */
const NOT_SAID =
  /\b(android|iphone|ipad|ios|apple|google|tiktok|instagram|youtube|fl studio|ableton|logic pro|garageband|free|price|sale|discount|best|top|popular)\b|#1/i;

describe('the App Store listing', () => {
  it("fits the App Store's limits", () => {
    expect(APPLE.title.length).toBeGreaterThanOrEqual(2);
    expect(APPLE.title.length).toBeLessThanOrEqual(30);
    expect(APPLE.subtitle.length).toBeLessThanOrEqual(30);
    expect(APPLE.promoText.length).toBeLessThanOrEqual(170);
    expect(APPLE.description.length).toBeLessThanOrEqual(4000);
    expect(APPLE.keywords.join(',').length).toBeLessThanOrEqual(100);
  });

  it('spends no keyword on a word the title or subtitle already has', () => {
    const named = new Set(wordsOf(`${APPLE.title} ${APPLE.subtitle}`));
    expect(new Set(APPLE.keywords).size).toBe(APPLE.keywords.length);
    for (const keyword of APPLE.keywords) {
      expect(keyword).toMatch(/^[a-z0-9#+]+$/);
      expect(named.has(keyword)).toBe(false);
    }
  });

  it('is named as the app is, and links to pages that exist', () => {
    expect(APPLE.title.startsWith(APP_CONFIG.expo.name)).toBe(true);
    expect(APPLE.marketingUrl).toBe(WEB_STUDIO_URL);
    expect(APPLE.supportUrl).toBe(`${REPOSITORY_URL}/issues`);
    expect(APPLE.privacyPolicyUrl).toBe(PRIVACY_POLICY_URL);
    expect(existsSync(join(ROOT, 'PRIVACY.md'))).toBe(true);
  });

  it('promises what the app has', () => {
    for (const fact of FACTS) expect(APPLE.description).toContain(fact);
    expect(APPLE.promoText).toContain(`${COMPOSED_SONGS.length} songs`);
  });
});

describe('the Google Play listing', () => {
  it("fits Google Play's limits", () => {
    expect(PLAY.title.length).toBeLessThanOrEqual(30);
    expect(PLAY.shortDescription.length).toBeLessThanOrEqual(80);
    expect(PLAY.fullDescription.length).toBeLessThanOrEqual(4000);
  });

  it('says what the App Store says, so the two never drift apart', () => {
    expect(PLAY.title).toBe(APPLE.title);
    expect(PLAY.fullDescription).toBe(APPLE.description);
  });
});

describe('both listings', () => {
  it('name no other platform, product, price or ranking', () => {
    const texts = [
      APPLE.title,
      APPLE.subtitle,
      APPLE.promoText,
      APPLE.description,
      APPLE.keywords.join(' '),
      PLAY.shortDescription,
    ];
    for (const text of texts) expect(text).not.toMatch(NOT_SAID);
  });
});

/** The listings in other languages: each store's own codes, as App Store Connect and Play name them. */
const APPLE_LOCALES = ['es-ES', 'es-MX', 'de-DE'] as const;
const PLAY_LOCALES = ['bg', 'es-ES', 'es-419', 'de-DE'] as const;
const appleIn = (locale: (typeof APPLE_LOCALES)[number]) => STORE_CONFIG.apple.info[locale];
const playIn = (locale: string, name: string) =>
  readFileSync(join(ROOT, 'fastlane/metadata/android', locale, `${name}.txt`), 'utf8').trimEnd();
/** The numbers every listing promises, written the same in every language. */
const NUMBERS = [
  PRESETS.length,
  COMPOSED_SONGS.length,
  GENRE_IDS.length,
  LESSONS.length,
  THEMES.length,
];
const lettersOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

describe('the listings in other languages', () => {
  it.each(APPLE_LOCALES)("fit the App Store's limits in %s, and keep the app's name", (locale) => {
    const listing = appleIn(locale);
    expect(listing.title).toBe(APPLE.title);
    expect(listing.subtitle.length).toBeLessThanOrEqual(30);
    expect(listing.promoText.length).toBeLessThanOrEqual(170);
    expect(listing.description.length).toBeLessThanOrEqual(4000);
    expect(listing.keywords.join(',').length).toBeLessThanOrEqual(100);
    expect(listing.privacyPolicyUrl).toBe(PRIVACY_POLICY_URL);
  });

  it.each(APPLE_LOCALES)('spend no keyword in %s on a word the title or subtitle has', (locale) => {
    const listing = appleIn(locale);
    const named = new Set(lettersOf(`${listing.title} ${listing.subtitle}`));
    expect(new Set(listing.keywords).size).toBe(listing.keywords.length);
    for (const keyword of listing.keywords) expect(named.has(keyword)).toBe(false);
  });

  it.each(PLAY_LOCALES)(
    "fit Google Play's limits in %s, and promise what the app has",
    (locale) => {
      expect(playIn(locale, 'title')).toBe(APPLE.title);
      expect(playIn(locale, 'short_description').length).toBeLessThanOrEqual(80);
      const description = playIn(locale, 'full_description');
      expect(description.length).toBeLessThanOrEqual(4000);
      for (const number of NUMBERS) expect(description).toContain(String(number));
      for (const language of LANGUAGE_NAMES.split(/, | or /))
        expect(description).toContain(language);
    },
  );

  it('say the same on both stores where both have the language', () => {
    expect(playIn('es-ES', 'full_description')).toBe(appleIn('es-ES').description);
    expect(playIn('de-DE', 'full_description')).toBe(appleIn('de-DE').description);
  });

  it('name no other platform or product', () => {
    const texts = [
      ...APPLE_LOCALES.flatMap((locale) => [appleIn(locale).subtitle, appleIn(locale).promoText]),
      ...PLAY_LOCALES.flatMap((locale) => [
        playIn(locale, 'short_description'),
        playIn(locale, 'full_description'),
      ]),
    ];
    for (const text of texts) {
      expect(text).not.toMatch(
        /\b(android|iphone|ipad|ios|apple|google|tiktok|instagram|youtube)\b/i,
      );
    }
  });
});
