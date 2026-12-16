import { describe, expect, it } from '@jest/globals';

import { fitMelody } from '@/domain/melody/fitMelody';
import { trackPitch } from '@/domain/melody/pitchTrack';
import { midiPitchOf, sungNotesOf, type SungNote } from '@/domain/melody/sungNotes';

import { silence, tick, whistle } from '../../support/sounds';

/** A, C, E and A again, a little out of tune, as a person whistles. */
const A_MINOR_TUNE = whistle([
  { hz: 442, seconds: 0.3 },
  { hz: 521, seconds: 0.3 },
  { hz: 662, seconds: 0.3 },
  { hz: 438, seconds: 0.5 },
]);

const FIT = { bpm: 90, bars: 2, lowest: 60, highest: 96 } as const;

const note = (startSeconds: number, seconds: number, pitch: number): SungNote => ({
  startSeconds,
  seconds,
  pitch,
});

describe('trackPitch', () => {
  it('hears the pitch of a tone', () => {
    const { pitches } = trackPitch(whistle([{ hz: 880, seconds: 0.4 }]));
    const heard = pitches.filter((pitch) => pitch !== undefined);
    expect(heard.length).toBeGreaterThan(10);
    for (const pitch of heard) expect(Math.abs(midiPitchOf(pitch) - 81)).toBeLessThan(0.2);
  });

  it('hears a low hum too', () => {
    const { pitches } = trackPitch(whistle([{ hz: 110, seconds: 0.4 }]));
    const heard = pitches.filter((pitch) => pitch !== undefined);
    expect(heard.length).toBeGreaterThan(5);
    for (const pitch of heard) expect(Math.abs(midiPitchOf(pitch) - 45)).toBeLessThan(0.3);
  });

  it('hears no pitch in silence or noise', () => {
    expect(trackPitch(silence()).pitches.every((pitch) => pitch === undefined)).toBe(true);
    expect(trackPitch(tick()).pitches.filter((pitch) => pitch !== undefined).length).toBeLessThan(
      2,
    );
  });
});

describe('sungNotesOf', () => {
  it('finds each note of a tune, when and how high', () => {
    const notes = sungNotesOf(trackPitch(A_MINOR_TUNE));
    expect(notes.map((sung) => Math.round(sung.pitch))).toEqual([69, 72, 76, 69]);
    expect(notes[1]?.startSeconds).toBeCloseTo(0.35, 1);
    expect(notes[3]?.seconds).toBeCloseTo(0.5, 1);
  });

  it('bridges a single frame without pitch', () => {
    const notes = sungNotesOf({
      pitches: [440, 440, undefined, 440, 440, 440, 440],
      frameSeconds: 0.02,
    });
    expect(notes).toHaveLength(1);
    expect(notes[0]?.seconds).toBeCloseTo(0.14);
  });

  it('leaves out slips too short to be notes', () => {
    expect(sungNotesOf({ pitches: [440, 440, undefined, undefined], frameSeconds: 0.02 })).toEqual(
      [],
    );
  });
});

describe('fitMelody', () => {
  it('has nothing to fit without notes', () => {
    expect(fitMelody([], FIT)).toBeUndefined();
  });

  it('hears the key, and moves every note into it', () => {
    const fitted = fitMelody(sungNotesOf(trackPitch(A_MINOR_TUNE)), FIT);
    expect(fitted?.key).toBe('A minor');
    expect(fitted?.notes.slice(0, 4).map((fit) => fit.midi)).toEqual([69, 72, 76, 69]);
    const withSlip = fitMelody(
      [note(0, 0.5, 69), note(0.5, 0.5, 72), note(1, 0.1, 70.6), note(1.1, 0.5, 69)],
      FIT,
    );
    expect(withSlip?.key).toBe('A minor');
    expect(withSlip?.notes.map((fit) => fit.midi)).not.toContain(70);
  });

  it('stretches a short tune over one bar and plays it twice', () => {
    const fitted = fitMelody([note(0, 0.5, 69), note(0.5, 0.5, 72)], FIT);
    expect(fitted?.notes.map((fit) => [fit.step, fit.length])).toEqual([
      [0, 8],
      [8, 8],
      [16, 8],
      [24, 8],
    ]);
  });

  it('stretches a long tune over the whole pattern', () => {
    const fitted = fitMelody([note(0, 3, 69), note(3, 3, 72)], FIT);
    expect(fitted?.notes.map((fit) => [fit.step, fit.length])).toEqual([
      [0, 16],
      [16, 16],
    ]);
  });

  it('keeps one note to a step, each ending before the next', () => {
    const fitted = fitMelody([note(0, 0.9, 69), note(0.01, 0.2, 72), note(0.5, 0.5, 76)], FIT);
    const firstBar = fitted?.notes.filter((fit) => fit.step < 16) ?? [];
    expect(firstBar.map((fit) => [fit.step, fit.length, fit.midi])).toEqual([
      [0, 8, 69],
      [8, 8, 76],
    ]);
  });

  it('moves a hum up into the instrument by whole octaves', () => {
    const fitted = fitMelody([note(0, 0.5, 45), note(0.5, 0.5, 48)], FIT);
    expect(fitted?.notes.map((fit) => fit.midi).slice(0, 2)).toEqual([69, 72]);
    expect(fitMelody([note(0, 0.5, 69), note(0.5, 0.5, 72)], FIT)?.notes[0]?.midi).toBe(69);
    for (const fit of fitted?.notes ?? []) {
      expect(fit.midi).toBeGreaterThanOrEqual(FIT.lowest);
      expect(fit.midi).toBeLessThanOrEqual(FIT.highest);
    }
  });

  it('brings a note far from the others into the range', () => {
    const fitted = fitMelody([note(0, 0.5, 69), note(0.5, 0.2, 69), note(0.7, 0.3, 105)], FIT);
    expect(Math.max(...(fitted?.notes.map((fit) => fit.midi) ?? []))).toBeLessThanOrEqual(96);
  });
});
