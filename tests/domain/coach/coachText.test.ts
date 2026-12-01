import { describe, expect, it } from '@jest/globals';

import { plainTextOf, spansOf } from '@/domain/coach/coachText';

describe('spansOf', () => {
  it('splits a paragraph into plain words, bold terms and code', () => {
    expect(spansOf('A **chord** is `"A3 C4 E4"` here.')).toEqual([
      { text: 'A ', style: 'plain' },
      { text: 'chord', style: 'bold' },
      { text: ' is ', style: 'plain' },
      { text: '"A3 C4 E4"', style: 'code' },
      { text: ' here.', style: 'plain' },
    ]);
  });

  it('keeps a paragraph with no marks as one plain span, and an empty one as none', () => {
    expect(spansOf('Just words.')).toEqual([{ text: 'Just words.', style: 'plain' }]);
    expect(spansOf('')).toEqual([]);
  });

  it('leaves a lone star or backtick as it is', () => {
    expect(spansOf('5 * 3 and a ` mark')).toEqual([{ text: '5 * 3 and a ` mark', style: 'plain' }]);
  });
});

describe('plainTextOf', () => {
  it('reads the words without their marks, a paragraph or a block of code to a line', () => {
    expect(plainTextOf(['A **kick**:', { code: 'kick.Volume = 1;' }])).toBe(
      'A kick:\nkick.Volume = 1;',
    );
  });
});
