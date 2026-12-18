import { describe, expect, it } from '@jest/globals';

import { requireRecordingName } from '@/domain/song/ids';
import { yourSoundLabel, yourSoundName } from '@/domain/sounds/yourSoundName';

const NONE: ReadonlySet<string> = new Set();

describe('yourSoundName', () => {
  it.each([
    ['Warm Strings.sf2', 'warm-strings'],
    ['  Café   Piano (v2).wav', 'cafe-piano-v2'],
    ['123.wav', 'sound-123'],
    ['.mp3', 'sound'],
    ['Звук.wav', 'sound'],
  ])('names "%s" as the code can: %s', (label, name) => {
    expect(yourSoundName(label, NONE)).toBe(name);
  });

  it('keeps a long name to 32 letters, ending on no hyphen', () => {
    const name = yourSoundName('a very long name for a sound brought in from a file', NONE);
    expect(name.length).toBeLessThanOrEqual(32);
    expect(name.endsWith('-')).toBe(false);
  });

  it('never takes a name already taken, nor one the app gives takes', () => {
    expect(yourSoundName('Warm strings', new Set(['warm-strings']))).toBe('warm-strings-2');
    expect(yourSoundName('Warm strings', new Set(['warm-strings', 'warm-strings-2']))).toBe(
      'warm-strings-3',
    );
    expect(yourSoundName('low 1', NONE)).toBe('low-1-2');
  });
});

describe('yourSoundLabel', () => {
  it('shows a name as words', () => {
    expect(yourSoundLabel(requireRecordingName('warm-strings'))).toBe('Warm strings');
  });
});
