import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { CREDITS } from '@/domain/about/credits';

const AUDIO = join(__dirname, '../../../assets/audio');

/** The license file beside each set of recordings, with its lines run together. */
const licenseFiles = readdirSync(AUDIO).map((folder) =>
  readFileSync(join(AUDIO, folder, 'LICENSE.md'), 'utf8').replace(/\s+/g, ' '),
);

describe('the credits', () => {
  it.each(CREDITS.map((credit) => [credit.work, credit] as const))(
    'say what a license file of the recordings says about %s',
    (_, credit) => {
      const file = licenseFiles.find((text) => text.includes(credit.work));
      expect(file).toBeDefined();
      expect(file).toContain(credit.author);
      expect(file).toContain(credit.sourceUrl);
      expect(file).toContain(credit.license.url);
      expect(file?.toLowerCase()).toContain(credit.changes.toLowerCase());
    },
  );

  it('credit every set of recordings', () => {
    for (const file of licenseFiles) {
      expect(CREDITS.some((credit) => file.includes(credit.work))).toBe(true);
    }
  });
});
