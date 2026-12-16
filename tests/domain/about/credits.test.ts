import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { CREDITS } from '@/domain/about/credits';

describe('the credits', () => {
  it('say what the piano license file says about the changes', () => {
    const licenseFile = readFileSync(
      join(__dirname, '../../../assets/audio/piano/LICENSE.md'),
      'utf8',
    ).replace(/\s+/g, ' ');
    for (const credit of CREDITS) {
      expect(licenseFile).toContain(credit.work);
      expect(licenseFile).toContain(credit.author);
      expect(licenseFile).toContain(credit.sourceUrl);
      expect(licenseFile).toContain(credit.license.url);
      expect(licenseFile.toLowerCase()).toContain(credit.changes.toLowerCase());
    }
  });
});
