import { describe, expect, it } from '@jest/globals';

import { requireRecordingName } from '@/domain/song/ids';
import { standInFor } from '@/domain/sounds/yourSound';

describe('standInFor', () => {
  it('gives a take its own stand-in, another hit the clap, and an instrument the piano', () => {
    expect(standInFor({ form: 'hit', name: requireRecordingName('low-2') })).toBe('kick808');
    expect(standInFor({ form: 'hit', name: requireRecordingName('door-slam') })).toBe('clap');
    expect(
      standInFor({ form: 'instrument', name: requireRecordingName('cello'), releaseSeconds: 1 }),
    ).toBe('piano');
  });
});
