import { describe, expect, it } from '@jest/globals';

import { keyName } from '@/domain/beatmaker/beatParts';
import { BEAT_STYLE_IDS, BEAT_STYLES, isBeatStyleId } from '@/domain/beatmaker/beatStyles';
import { BEAT_BARS, beatFingerprint, beatSong, planBeat } from '@/domain/beatmaker/makeBeat';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { TAKE_ROLES } from '@/domain/recording/guidedTakes';
import { requireChannelId, requireRecordingName } from '@/domain/song/ids';
import { SONG_LIMITS, stepCount, STEPS_PER_BAR } from '@/domain/song/limits';

const RECORDINGS = {
  low: requireRecordingName('low-1'),
  snap: requireRecordingName('snap-2'),
  tick: requireRecordingName('tick-1'),
};
/** What trap seed 5 played before beats had a bass, chords and a lead, which must not change it. */
const TRAP_5_DRUMS =
  'X......X..X.....|X......X..X...../........X......x|........X...x.../x.x.x.x.xxx.x.x.|xxx.x.x.xxx.x.x.';
const SEEDS = Array.from({ length: 40 }, (_, index) => index * 7919);

describe('BEAT_STYLES', () => {
  it('writes every bar as a bar of steps', () => {
    for (const style of Object.values(BEAT_STYLES)) {
      for (const bar of TAKE_ROLES.flatMap((role) => style.grooves[role])) {
        expect(bar).toMatch(new RegExp(`^[xX.]{${STEPS_PER_BAR}}$`));
      }
      for (const fill of style.fills) expect(fill).toMatch(/^[xX.]{4}$/);
    }
  });

  it('keeps the tempo and the swing within what a song allows', () => {
    for (const { bpm, swing } of Object.values(BEAT_STYLES)) {
      expect(bpm.min).toBeGreaterThanOrEqual(SONG_LIMITS.bpm.min);
      expect(bpm.max).toBeLessThanOrEqual(SONG_LIMITS.bpm.max);
      expect(swing.min).toBeGreaterThanOrEqual(SONG_LIMITS.swing.min);
      expect(swing.max).toBeLessThanOrEqual(SONG_LIMITS.swing.max);
    }
  });

  it('knows its own styles, and nothing else', () => {
    expect(BEAT_STYLE_IDS.every(isBeatStyleId)).toBe(true);
    expect(isBeatStyleId('polka')).toBe(false);
    expect(isBeatStyleId(3)).toBe(false);
  });
});

describe('planBeat', () => {
  it('makes the same beat from the same recipe', () => {
    expect(planBeat({ style: 'trap', seed: 5 })).toEqual(planBeat({ style: 'trap', seed: 5 }));
  });

  it('makes many different beats in a style', () => {
    const fingerprints = new Set(
      SEEDS.map((seed) => beatFingerprint(planBeat({ style: 'lofi', seed }))),
    );
    expect(fingerprints.size).toBeGreaterThan(SEEDS.length / 2);
  });

  it('makes unlike beats from one seed in different styles', () => {
    const fingerprints = new Set(
      BEAT_STYLE_IDS.map((style) => beatFingerprint(planBeat({ style, seed: 1 }))),
    );
    expect(fingerprints.size).toBe(BEAT_STYLE_IDS.length);
  });

  it('stays within its style, and gives every sound something to play', () => {
    for (const style of BEAT_STYLE_IDS) {
      const ranges = BEAT_STYLES[style];
      for (const seed of SEEDS) {
        const plan = planBeat({ style, seed });
        expect(plan.bpm).toBeGreaterThanOrEqual(ranges.bpm.min);
        expect(plan.bpm).toBeLessThanOrEqual(ranges.bpm.max);
        expect(plan.swing).toBeGreaterThanOrEqual(ranges.swing.min);
        expect(plan.swing).toBeLessThanOrEqual(ranges.swing.max);
        for (const role of TAKE_ROLES) {
          expect(plan.steps[role]).toHaveLength(stepCount(BEAT_BARS));
          expect(plan.steps[role].some((step) => step > 0)).toBe(true);
          expect(plan.tuning[role]).toBeGreaterThanOrEqual(ranges.tuning[role].min);
          expect(plan.tuning[role]).toBeLessThanOrEqual(ranges.tuning[role].max);
        }
      }
    }
  });

  it('starts every beat on its low sound', () => {
    for (const seed of SEEDS) {
      expect(planBeat({ style: 'house', seed }).steps.low[0]).toBe(2);
    }
  });
});

describe('beatSong', () => {
  const plan = planBeat({ style: 'boomBap', seed: 11 });

  it('plays each recording on a drum named after its sound, tuned as planned', () => {
    expect(beatSong(plan, RECORDINGS).channels.slice(0, TAKE_ROLES.length)).toMatchObject([
      { id: 'low', recording: 'low-1', pitch: plan.tuning.low },
      { id: 'snap', recording: 'snap-2', pitch: plan.tuning.snap },
      { id: 'tick', recording: 'tick-1', pitch: plan.tuning.tick },
    ]);
  });

  it('is a loop of the planned bars, tempo and swing', () => {
    const song = beatSong(plan, RECORDINGS);
    expect(song).toMatchObject({ bpm: plan.bpm, swing: plan.swing, arrangement: [] });
    expect(song.patterns).toHaveLength(1);
    expect(song.patterns[0]).toMatchObject({ bars: BEAT_BARS, hits: plan.steps });
  });

  it("plays a tune on the style's lead, in the key it was heard in", () => {
    const tune = [
      { startSeconds: 0, seconds: 0.4, pitch: 69 },
      { startSeconds: 0.5, seconds: 0.4, pitch: 72 },
      { startSeconds: 1, seconds: 0.6, pitch: 69 },
    ];
    const song = beatSong(plan, RECORDINGS, tune);
    expect(song.key).toBe('A minor');
    expect(song.channels.at(-1)).toMatchObject({
      kind: 'instrument',
      id: 'melody',
      sound: BEAT_STYLES.boomBap.parts.lead.sound,
    });
    expect(Object.values(song.patterns[0].notes).flat().length).toBeGreaterThan(0);
    expect(parseSongCode(writeSongCode(song))).toMatchObject({ status: 'parsed', song });
  });

  it('plays a bass, chords and a lead of its own over the drums, in its planned key', () => {
    const song = beatSong(plan, RECORDINGS);
    const { parts } = BEAT_STYLES.boomBap;
    expect(song.channels.slice(TAKE_ROLES.length)).toMatchObject([
      { kind: 'instrument', id: 'bass', sound: parts.bass.sound },
      { kind: 'instrument', id: 'chords', sound: parts.chords.sound },
      { kind: 'instrument', id: 'melody', sound: parts.lead.sound },
    ]);
    expect(song.key).toBe(keyName(plan.harmony.key));
    for (const id of ['bass', 'chords', 'melody']) {
      expect(song.patterns[0].notes[requireChannelId(id)]?.length).toBeGreaterThan(0);
    }
  });

  it('plays the same drums from a recipe as before it had parts', () => {
    expect(beatFingerprint(planBeat({ style: 'trap', seed: 5 }))).toBe(TRAP_5_DRUMS);
  });

  it('writes code that reads back as the same song', () => {
    for (const style of BEAT_STYLE_IDS) {
      for (const seed of SEEDS.slice(0, 5)) {
        const song = beatSong(planBeat({ style, seed }), RECORDINGS);
        expect(parseSongCode(writeSongCode(song))).toMatchObject({ status: 'parsed', song });
      }
    }
  });
});
