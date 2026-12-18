import { describe, expect, it } from '@jest/globals';

import { readMelody, soundingNotes } from '@/domain/classics/melody';
import { COMPOSERS, THEME_SOURCES } from '@/domain/classics/themes';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

describe('the themes', () => {
  it('number more than fifty, each with an id of its own', () => {
    const ids = THEME_SOURCES.map((theme) => theme.id);
    expect(ids.length).toBeGreaterThanOrEqual(50);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(THEME_SOURCES.map((theme) => [theme.id, theme] as const))(
    '%s reads, bar for bar, and fits its instrument',
    (_, theme) => {
      const melody = readMelody(theme);
      const { lowest, highest } = INSTRUMENTS[theme.instrument];
      for (const note of soundingNotes(melody)) {
        expect(note.midi).toBeGreaterThanOrEqual(lowest);
        expect(note.midi).toBeLessThanOrEqual(highest);
      }
    },
  );

  it('were written in their composers’ lifetimes, at a tempo the studio plays', () => {
    for (const theme of THEME_SOURCES) {
      const { born, died } = COMPOSERS[theme.composer];
      expect(theme.year).toBeGreaterThan(born);
      expect(theme.year).toBeLessThanOrEqual(died);
      expect(theme.bpm).toBeGreaterThanOrEqual(40);
      expect(theme.bpm).toBeLessThanOrEqual(240);
    }
  });
});
