import { describe, expect, it } from '@jest/globals';

import { floppyTipOn } from '@/domain/start/floppyVisits';

describe('floppyTipOn', () => {
  it('stays away on the first visit, then comes every third with the next tip', () => {
    const tips = Array.from({ length: 12 }, (_, index) => floppyTipOn(index + 1, 3));
    expect(tips).toEqual([
      undefined,
      0,
      undefined,
      undefined,
      1,
      undefined,
      undefined,
      2,
      undefined,
      undefined,
      0,
      undefined,
    ]);
  });

  it('brings nothing when he has no tips, or before any visit', () => {
    expect(floppyTipOn(2, 0)).toBeUndefined();
    expect(floppyTipOn(0, 3)).toBeUndefined();
  });
});
