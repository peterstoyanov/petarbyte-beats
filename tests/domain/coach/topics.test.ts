import { describe, expect, it } from '@jest/globals';

import type { CoachCommand } from '@/domain/coach/coachCommands';
import { plainTextOf } from '@/domain/coach/coachText';
import { TOPICS, type CoachContext } from '@/domain/coach/topics';
import { findPreset } from '@/presets/catalog';

import { songFrom } from '../editing/songFrom';

const SONG = songFrom('var song = new Song(bpm: 96, swing: 20, key: "F# minor");');
const CONTEXT: CoachContext = { song: SONG, pattern: SONG.patterns[0] };
const commands = (): CoachCommand[] =>
  TOPICS.flatMap((topic) => topic.actions?.(CONTEXT) ?? []).map((button) => button.command);

describe('TOPICS', () => {
  it('answers every topic with words about this song', () => {
    for (const topic of TOPICS) {
      expect(plainTextOf(topic.answer(CONTEXT)).length).toBeGreaterThan(0);
    }
    const tempo = TOPICS.find((topic) => topic.title === 'Tempo (BPM)');
    expect(plainTextOf(tempo?.answer(CONTEXT) ?? [])).toContain('Yours is 96 BPM');
  });

  it('opens only songs the app has', () => {
    const opened = commands().flatMap((command) =>
      command.kind === 'openSong' ? [command.presetId] : [],
    );
    expect(opened.length).toBeGreaterThan(0);
    for (const presetId of opened) expect(findPreset(presetId)).toBeDefined();
  });

  it('plays the scale of the song from its root', () => {
    const scale = TOPICS.find((topic) => topic.title === 'Keys and scales')?.actions?.(CONTEXT)[0];
    // F# minor above middle C: F#4 G#4 A4 B4 C#5 D5 E5 and F#5.
    expect(scale?.command).toEqual({
      kind: 'hear',
      chords: [[66], [68], [69], [71], [73], [74], [76], [78]],
      gapSeconds: 0.25,
    });
  });

  it('gives each topic its own title', () => {
    const titles = TOPICS.map((topic) => topic.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
