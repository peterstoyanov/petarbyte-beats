import { describe, expect, it } from '@jest/globals';

import { renderPlan } from '@/domain/export/renderPlan';

import { songFrom } from '../editing/songFrom';

/** 120 BPM: a step lasts 0.125 s. */
const STEP = 0.125;

describe('renderPlan', () => {
  it('loops a pattern of one bar four times, then leaves 2.5 s to ring out', () => {
    const plan = renderPlan(
      songFrom('var song = new Song(bpm: 120);', 'var kick = song.Drum(Drums.Kick808);'),
    );
    expect(plan.steps).toHaveLength(64);
    expect(plan.steps[0]?.time).toBeCloseTo(0.05);
    expect(plan.steps[17]).toMatchObject({ step: 1 });
    expect(plan.seconds).toBeCloseTo(64 * STEP + 2.5);
  });

  it('loops a longer pattern twice, and plays an arrangement once with 3 s to ring out', () => {
    const twoBars = songFrom(
      'var song = new Song(bpm: 120, bars: 2);',
      'var kick = song.Drum(Drums.Kick808);',
    );
    expect(renderPlan(twoBars).steps).toHaveLength(64);

    const arranged = songFrom(
      'var song = new Song(bpm: 120);',
      'var kick = song.Drum(Drums.Kick808);',
      'var intro = song.Pattern(bars: 1);',
      'var verse = song.Pattern(bars: 2);',
      'song.Arrange(intro, verse, verse);',
    );
    const plan = renderPlan(arranged);
    expect(plan.steps).toHaveLength(16 + 32 + 32);
    expect(plan.steps[16]?.pattern.name).toBe('verse');
    expect(plan.seconds).toBeCloseTo(80 * STEP + 3);
  });

  it('plays the off steps late by the swing', () => {
    const swung = songFrom(
      'var song = new Song(bpm: 120, swing: 50);',
      'var kick = song.Drum(Drums.Kick808);',
    );
    const [first, second] = renderPlan(swung).steps;
    expect((second?.time ?? 0) - (first?.time ?? 0)).toBeGreaterThan(STEP);
  });
});
