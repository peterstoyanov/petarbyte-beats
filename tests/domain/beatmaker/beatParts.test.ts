import { describe, expect, it } from '@jest/globals';

import { keyName, partNotes, planHarmony } from '@/domain/beatmaker/beatParts';
import { BEAT_STYLE_IDS, BEAT_STYLES } from '@/domain/beatmaker/beatStyles';
import { BEAT_BARS, planBeat } from '@/domain/beatmaker/makeBeat';
import { seededRandom } from '@/domain/beatmaker/seededRandom';
import { pitchClassOf } from '@/domain/music/notes';
import { SCALES, type Key } from '@/domain/music/scales';
import { stepCount, STEPS_PER_BAR, VELOCITY_RANGE } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

const SEEDS = Array.from({ length: 30 }, (_, index) => index * 104729 + 1);
const TOTAL = stepCount(BEAT_BARS);

const isInKey = (midi: number, key: Key) =>
  SCALES[key.scale].some((offset) => offset === pitchClassOf(midi - key.root));

const everyBeat = () =>
  BEAT_STYLE_IDS.flatMap((style) =>
    SEEDS.map((seed) => {
      const plan = planBeat({ style, seed });
      const { parts } = BEAT_STYLES[style];
      return { style, plan, parts, notes: partNotes(plan.harmony, parts, plan.harmony.key) };
    }),
  );

const expectPlayable = (notes: readonly Note[], lowest: number, highest: number) => {
  for (const note of notes) {
    expect(note.step).toBeGreaterThanOrEqual(0);
    expect(note.length).toBeGreaterThanOrEqual(1);
    expect(note.step + note.length).toBeLessThanOrEqual(TOTAL);
    expect(note.midi).toBeGreaterThanOrEqual(lowest);
    expect(note.midi).toBeLessThanOrEqual(highest);
    expect(note.velocity).toBeGreaterThanOrEqual(VELOCITY_RANGE.min);
    expect(note.velocity).toBeLessThanOrEqual(VELOCITY_RANGE.max);
  }
};

describe('BEAT_STYLES parts', () => {
  it('writes every bar of a part as a bar of steps, and builds chords on degrees of a key', () => {
    for (const { parts } of Object.values(BEAT_STYLES)) {
      const bars = [
        ...(parts.bass.rhythm === 'kick' ? [] : parts.bass.rhythm),
        ...parts.chords.rhythm,
        ...parts.lead.rhythm,
      ];
      for (const bar of bars) expect(bar).toMatch(new RegExp(`^[xX.]{${STEPS_PER_BAR}}$`));
      for (const progression of parts.progressions) {
        for (const degree of progression) expect(degree).toBeGreaterThanOrEqual(0);
        for (const degree of progression) expect(degree).toBeLessThan(7);
      }
    }
  });

  it('gives every style a sound of its own for each part', () => {
    for (const { parts } of Object.values(BEAT_STYLES)) {
      expect(INSTRUMENTS[parts.bass.sound].group).toBe('Bass');
      expect(new Set([parts.bass.sound, parts.chords.sound, parts.lead.sound]).size).toBe(3);
    }
  });
});

describe('planHarmony', () => {
  it('makes the same harmony from the same seed', () => {
    const plan = () =>
      planHarmony({
        parts: BEAT_STYLES.lofi.parts,
        kick: planBeat({ style: 'lofi', seed: 2 }).steps.low,
        bars: BEAT_BARS,
        random: seededRandom(9),
      });
    expect(plan()).toEqual(plan());
  });

  it('puts a bass on the kick where the style says so', () => {
    for (const seed of SEEDS) {
      const plan = planBeat({ style: 'trap', seed });
      expect(plan.harmony.bass).toEqual(plan.steps.low);
    }
  });

  it('makes beats in many keys and progressions', () => {
    const harmonies = new Set(
      SEEDS.map((seed) => {
        const { key, progression } = planBeat({ style: 'boomBap', seed }).harmony;
        return `${keyName(key)} ${progression.join()}`;
      }),
    );
    expect(harmonies.size).toBeGreaterThan(SEEDS.length / 2);
  });

  it('strikes every chord of the progression', () => {
    for (const { plan } of everyBeat()) {
      const { chords, progression } = plan.harmony;
      const span = TOTAL / progression.length;
      for (let change = 0; change < TOTAL; change += span)
        expect(chords[change]).toBeGreaterThan(0);
    }
  });

  it('plays the lead as a hook: the same rhythm in every bar', () => {
    for (const { plan } of everyBeat()) {
      const steps = plan.harmony.lead.map((hit) => hit.step);
      const first = steps.filter((step) => step < STEPS_PER_BAR);
      expect(steps).toEqual([...first, ...first.map((step) => step + STEPS_PER_BAR)]);
    }
  });
});

describe('partNotes', () => {
  it("plays every part within its sound's range and the loop", () => {
    for (const { parts, notes } of everyBeat()) {
      for (const part of ['bass', 'chords', 'lead'] as const) {
        const { lowest, highest } = INSTRUMENTS[parts[part].sound];
        expect(notes[part].length).toBeGreaterThan(0);
        expectPlayable(notes[part], lowest, highest);
      }
    }
  });

  it('keeps every note in the key', () => {
    for (const { plan, notes } of everyBeat()) {
      for (const note of [...notes.bass, ...notes.chords, ...notes.lead]) {
        expect(isInKey(note.midi, plan.harmony.key)).toBe(true);
      }
    }
  });

  it('plays the bass under the chords, and the root of the chord playing', () => {
    for (const { plan, notes } of everyBeat()) {
      const scale = SCALES[plan.harmony.key.scale];
      const { progression } = plan.harmony;
      for (const note of notes.bass) {
        const chord = progression[Math.floor((note.step * progression.length) / TOTAL)] ?? 0;
        expect(pitchClassOf(note.midi)).toBe(
          pitchClassOf(plan.harmony.key.root + (scale[chord] ?? 0)),
        );
        expect(note.midi).toBeLessThan(
          Math.min(...notes.chords.map((chordNote) => chordNote.midi)),
        );
      }
    }
  });

  it('stacks three notes on every chord, or four with a seventh', () => {
    for (const { parts, notes } of everyBeat()) {
      const perStep = new Map<number, number>();
      for (const note of notes.chords) perStep.set(note.step, (perStep.get(note.step) ?? 0) + 1);
      for (const count of perStep.values()) expect(count).toBe(parts.chords.hasSeventh ? 4 : 3);
    }
  });

  it('ends the lead on the root of the last chord', () => {
    for (const { plan, notes } of everyBeat()) {
      const last = notes.lead.at(-1);
      const chord = plan.harmony.progression.at(-1) ?? 0;
      const scale = SCALES[plan.harmony.key.scale];
      expect(last && pitchClassOf(last.midi)).toBe(
        pitchClassOf(plan.harmony.key.root + (scale[chord] ?? 0)),
      );
    }
  });

  it('moves every part into the key a tune was sung in', () => {
    const plan = planBeat({ style: 'house', seed: 4 });
    const { parts } = BEAT_STYLES.house;
    const sung: Key = { root: 2, scale: 'major' };
    const notes = partNotes(plan.harmony, parts, sung);
    for (const note of [...notes.bass, ...notes.chords, ...notes.lead]) {
      expect(isInKey(note.midi, sung)).toBe(true);
    }
  });

  it('reads any scale as a major or a minor one', () => {
    const plan = planBeat({ style: 'drill', seed: 8 });
    const blues = partNotes(plan.harmony, BEAT_STYLES.drill.parts, { root: 0, scale: 'blues' });
    const minor = partNotes(plan.harmony, BEAT_STYLES.drill.parts, { root: 0, scale: 'minor' });
    expect(blues).toEqual(minor);
    const chromatic = partNotes(plan.harmony, BEAT_STYLES.drill.parts, {
      root: 0,
      scale: 'chromatic',
    });
    expect(chromatic).toEqual(
      partNotes(plan.harmony, BEAT_STYLES.drill.parts, { root: 0, scale: 'major' }),
    );
  });

  it('names a key as the code writes it', () => {
    expect(keyName({ root: 9, scale: 'minor' })).toBe('A minor');
  });
});
