import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';

import { WRITTEN_CODES } from '../../support/presets';

describe('the web studio songs', () => {
  it.each(WRITTEN_CODES)('%s is read and written back exactly', (_id, code) => {
    const result = parseSongCode(code);
    if (result.status !== 'parsed') throw new Error(result.problem.message);

    expect(writeSongCode(result.song)).toBe(code);
  });
});
