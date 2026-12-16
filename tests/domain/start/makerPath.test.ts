import { describe, expect, it } from '@jest/globals';

import { firstStudioView, isMakerPath, MAKER_PATHS, showsCode } from '@/domain/start/makerPath';

describe('maker paths', () => {
  it('knows its own paths and nothing else', () => {
    for (const path of MAKER_PATHS) expect(isMakerPath(path)).toBe(true);
    expect(isMakerPath('music')).toBe(false);
    expect(isMakerPath(undefined)).toBe(false);
  });

  it('opens the studio on the code only for those who came for the code', () => {
    expect(MAKER_PATHS.map(firstStudioView)).toEqual(['code', 'rack', 'rack', 'code', 'rack']);
    expect(firstStudioView(undefined)).toBe('rack');
  });

  it('hides the code only from those who asked for music alone', () => {
    expect(MAKER_PATHS.filter((path) => !showsCode(path))).toEqual(['music-only']);
    expect(showsCode(undefined)).toBe(true);
  });
});
