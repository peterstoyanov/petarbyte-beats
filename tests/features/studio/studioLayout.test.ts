import { describe, expect, it } from '@jest/globals';

import { RAIL_WIDTH, studioLayout } from '@/features/studio/studioLayout';

describe('studioLayout', () => {
  it('keeps the tabs at the bottom of a phone held upright, the whole width for the music', () => {
    expect(studioLayout({ width: 402, height: 874, hasCode: true })).toEqual({
      hasRail: false,
      codeWidth: undefined,
      stageWidth: 402,
    });
  });

  it('puts the views down a rail on a tablet upright, with the code a view of its own', () => {
    expect(studioLayout({ width: 834, height: 1194, hasCode: true })).toEqual({
      hasRail: true,
      codeWidth: undefined,
      stageWidth: 834 - RAIL_WIDTH,
    });
  });

  it('opens the code beside the music on a tablet on its side', () => {
    const layout = studioLayout({ width: 1194, height: 834, hasCode: true });
    expect(layout.hasRail).toBe(true);
    expect(layout.codeWidth).toBe(478);
    expect(layout.stageWidth).toBe(1194 - RAIL_WIDTH - 478);
  });

  it('keeps the code between its narrowest and widest', () => {
    expect(studioLayout({ width: 860, height: 700, hasCode: true }).codeWidth).toBe(360);
    expect(studioLayout({ width: 1366, height: 1024, hasCode: true }).codeWidth).toBe(520);
  });

  it('leaves the code out for a phone on its side, too short for both, and for music alone', () => {
    expect(studioLayout({ width: 874, height: 402, hasCode: true })).toMatchObject({
      hasRail: true,
      codeWidth: undefined,
    });
    expect(studioLayout({ width: 1194, height: 834, hasCode: false }).codeWidth).toBeUndefined();
  });
});
