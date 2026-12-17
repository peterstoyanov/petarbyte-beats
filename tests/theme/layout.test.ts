import { describe, expect, it } from '@jest/globals';

import { widthClassOf } from '@/theme/layout';

describe('widthClassOf', () => {
  it('names a phone upright compact, a tablet upright medium and a tablet on its side expanded', () => {
    expect(widthClassOf(402)).toBe('compact');
    expect(widthClassOf(599)).toBe('compact');
    expect(widthClassOf(600)).toBe('medium');
    expect(widthClassOf(834)).toBe('medium');
    expect(widthClassOf(839)).toBe('medium');
    expect(widthClassOf(840)).toBe('expanded');
    expect(widthClassOf(1194)).toBe('expanded');
  });
});
