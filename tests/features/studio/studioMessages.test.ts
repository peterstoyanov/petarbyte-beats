import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import { CHANNEL_MESSAGES } from '@/features/studio/channel/channelMessages';
import { CODE_MESSAGES } from '@/features/studio/code/codeMessages';
import { HELPER_MESSAGES } from '@/features/studio/helper/helperMessages';
import { PATTERN_MESSAGES } from '@/features/studio/patterns/patternMessages';
import { ROLL_MESSAGES } from '@/features/studio/roll/rollMessages';
import { SHARE_MESSAGES } from '@/features/studio/share/shareMessages';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { TRANSPORT_MESSAGES } from '@/features/studio/transport/transportMessages';
import type { BringInProblem } from '@/features/yourSounds/bringIn';
import { BRING_IN_MESSAGES } from '@/features/yourSounds/bringInMessages';

import { everyPhrase } from '../../support/everyPhrase';

const CATALOGS = {
  studio: STUDIO_MESSAGES,
  transport: TRANSPORT_MESSAGES,
  channel: CHANNEL_MESSAGES,
  roll: ROLL_MESSAGES,
  patterns: PATTERN_MESSAGES,
  code: CODE_MESSAGES,
  share: SHARE_MESSAGES,
  helper: HELPER_MESSAGES,
};

const PROBLEMS: readonly BringInProblem[] = [
  { kind: 'notSoundFont' },
  { kind: 'compressed' },
  { kind: 'incomplete' },
  { kind: 'noInstruments' },
  { kind: 'notSound' },
  { kind: 'silent' },
  { kind: 'unreadable' },
  { kind: 'noRecordings', preset: 'Choir' },
  { kind: 'tooLarge', preset: 'Choir' },
];

describe('the words of the studio', () => {
  it.each(Object.entries(CATALOGS))(
    'say every %s phrase in every language, as many as English has',
    (_, catalog) => {
      const english = everyPhrase(catalog.en);
      for (const locale of LOCALES) {
        const phrases = everyPhrase(catalog[locale]);
        expect(phrases.map(({ path }) => path)).toEqual(english.map(({ path }) => path));
        for (const { text } of phrases) expect(text.trim()).not.toBe('');
      }
    },
  );

  it('tell why a file could not be brought in, in every language, naming the instrument', () => {
    for (const locale of LOCALES) {
      const told = PROBLEMS.map(BRING_IN_MESSAGES[locale].problem);
      expect(new Set(told).size).toBe(PROBLEMS.length);
      expect(told.at(-1)).toContain('Choir');
    }
  });

  it('count bars, patterns and channels in each language’s grammar', () => {
    expect(PATTERN_MESSAGES.bg.bars(1)).toBe('1 такт');
    expect(PATTERN_MESSAGES.bg.bars(4)).toBe('4 такта');
    expect(PATTERN_MESSAGES.es.bars(2)).toBe('2 compases');
    expect(PATTERN_MESSAGES.de.bars(8)).toBe('8 Takte');
    expect(CHANNEL_MESSAGES.bg.full(24)).toBe('Най-много 24 канала.');
    expect(STUDIO_MESSAGES.de.rack.notes('lead', 1)).toBe('lead, 1 Note in diesem Pattern');
  });
});
