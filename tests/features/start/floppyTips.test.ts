import { describe, expect, it } from '@jest/globals';

import { LESSONS } from '@/domain/coach/lessons';
import { FLOPPY_TIPS } from '@/features/start/floppyTips';
import { findPreset } from '@/presets/catalog';

describe('Floppy’s tips', () => {
  it('each send the person somewhere that exists', () => {
    expect(FLOPPY_TIPS.length).toBeGreaterThan(3);
    for (const { action } of FLOPPY_TIPS) {
      if (action.kind === 'listen') expect(findPreset(action.presetId)).toBeDefined();
      if (action.kind === 'lesson') expect(LESSONS[action.lesson]).toBeDefined();
    }
  });
});
