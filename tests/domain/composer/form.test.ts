import { describe, expect, it } from '@jest/globals';

import {
  fitForm,
  FORMS,
  SECTION_BARS,
  SONG_SECONDS,
  sectionKindsOf,
  sectionName,
  type Form,
  type FormPart,
} from '@/domain/composer/form';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import { stepSeconds } from '@/domain/song/timing';

const secondsOf = (parts: readonly FormPart[], bpm: number): number =>
  parts.reduce((total, part) => total + part.passes, 0) *
  SECTION_BARS *
  STEPS_PER_BAR *
  stepSeconds(bpm);

const RAP: Form = ['intro', 'verse', 'chorus', 'verse', 'chorus', 'outro'];

describe('sectionName', () => {
  it('calls a chorus a hook in hip hop and a drop in a club, with a build before it', () => {
    expect(sectionName('chorus', 'hipHop')).toBe('hook');
    expect(sectionName('chorus', 'electronic')).toBe('drop');
    expect(sectionName('pre', 'electronic')).toBe('build');
    expect(sectionName('bridge', 'electronic')).toBe('breakdown');
  });

  it('keeps the plain names where a family has no word of its own', () => {
    expect(sectionName('chorus', 'band')).toBe('chorus');
    expect(sectionName('verse', 'hipHop')).toBe('verse');
  });
});

describe('fitForm', () => {
  it('plays eight bars of verse and chorus and four of the rest when that is long enough', () => {
    expect(fitForm(RAP, 90)).toEqual([
      { kind: 'intro', passes: 1 },
      { kind: 'verse', passes: 2 },
      { kind: 'chorus', passes: 2 },
      { kind: 'verse', passes: 2 },
      { kind: 'chorus', passes: 2 },
      { kind: 'outro', passes: 1 },
    ]);
  });

  it('gives a fast song sixteen-bar verses first, as a rap verse runs', () => {
    const parts = fitForm(RAP, 145);

    expect(parts.filter((part) => part.kind === 'verse').map((part) => part.passes)).toEqual([
      4, 4,
    ]);
    expect(secondsOf(parts, 145)).toBeGreaterThanOrEqual(SONG_SECONDS.min);
  });

  it('grows the choruses, the intro and the outro too when the verses are not enough', () => {
    const club = FORMS.club[0];
    const parts = fitForm(club, 176);

    expect(secondsOf(parts, 176)).toBeGreaterThanOrEqual(SONG_SECONDS.min);
    expect(parts.find((part) => part.kind === 'intro')?.passes).toBe(2);
  });

  it('shortens a slow song, the bridge and then the last verse first', () => {
    const song = FORMS.song[0];
    const parts = fitForm(song, 70);

    expect(secondsOf(parts, 70)).toBeLessThanOrEqual(SONG_SECONDS.max);
    expect(parts.filter((part) => part.kind === 'verse').map((part) => part.passes)).toEqual([
      2, 1,
    ]);
  });

  it('keeps every form of every tempo the composer plays within the song lengths', () => {
    for (const form of Object.values(FORMS).flat()) {
      for (const bpm of [70, 90, 120, 140, 176]) {
        const seconds = secondsOf(fitForm(form, bpm), bpm);
        expect(seconds).toBeGreaterThanOrEqual(SONG_SECONDS.min);
        expect(seconds).toBeLessThanOrEqual(SONG_SECONDS.max + 1);
      }
    }
  });
});

describe('sectionKindsOf', () => {
  it('lists each kind of section once, in the order it first plays', () => {
    expect(sectionKindsOf(RAP)).toEqual(['intro', 'verse', 'chorus', 'outro']);
  });
});
