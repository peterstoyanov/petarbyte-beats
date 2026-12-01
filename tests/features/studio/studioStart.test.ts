import { describe, expect, it } from '@jest/globals';

import { parseStudioStart, studioStartParam } from '@/features/studio/studioStart';

describe('studio starts', () => {
  it('writes a start into an address and reads it back', () => {
    expect(parseStudioStart(studioStartParam({ kind: 'listen' }))).toEqual({ kind: 'listen' });
    expect(parseStudioStart(studioStartParam({ kind: 'lesson', lesson: 7 }))).toEqual({
      kind: 'lesson',
      lesson: 7,
    });
  });

  it('asks for nothing with no start, or one it does not know', () => {
    expect(parseStudioStart(undefined)).toBeUndefined();
    expect(parseStudioStart('dance')).toBeUndefined();
    expect(parseStudioStart('lesson-99')).toBeUndefined();
    expect(parseStudioStart('lesson-1.5')).toBeUndefined();
    expect(parseStudioStart('lesson-')).toBeUndefined();
    expect(parseStudioStart('lesson-1e0')).toBeUndefined();
  });
});
