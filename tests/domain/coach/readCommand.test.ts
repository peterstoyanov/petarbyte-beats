import { describe, expect, it } from '@jest/globals';

import { readCommand } from '@/domain/coach/readCommand';

import { songFrom } from '../editing/songFrom';

const SONG = songFrom('var song = new Song(bpm: 120);');
const SONGS = [
  { id: 'warehouse', title: 'Warehouse' },
  { id: 'neon-rooftop', title: 'Neon Rooftop' },
];
const read = (question: string) => readCommand(question, { song: SONG, songs: SONGS });

describe('readCommand', () => {
  it('plays and stops', () => {
    expect(read('Play')?.command).toEqual({ kind: 'play' });
    expect(read('play it!')?.command).toEqual({ kind: 'play' });
    expect(read('stop')).toEqual({ command: { kind: 'stop' }, reply: 'Stopped.' });
  });

  it("sets the tempo it is told, kept within the song's limits", () => {
    expect(read('tempo to 90')).toEqual({
      command: { kind: 'setTempo', bpm: 90 },
      reply: 'Tempo set to 90 BPM.',
    });
    expect(read('make it 140 bpm')?.command).toEqual({ kind: 'setTempo', bpm: 140 });
    expect(read('bpm 999')?.reply).toMatch(/^Tempo set to \d+ BPM\.$/);
    expect(read('bpm 999')?.command).not.toEqual({ kind: 'setTempo', bpm: 999 });
  });

  it('moves the tempo by ten for faster and slower', () => {
    expect(read('a bit faster please')).toEqual({
      command: { kind: 'setTempo', bpm: 130 },
      reply: 'Faster: 130 BPM.',
    });
    expect(read('slow down')?.command).toEqual({ kind: 'setTempo', bpm: 110 });
  });

  it('adds a sound by its name, and says where its hits or notes go', () => {
    expect(read('add a flute')).toEqual({
      command: { kind: 'addChannel', sound: 'flute' },
      reply: 'Added Flute. Draw notes for it in the piano roll.',
    });
    expect(read('give me a clap please')?.reply).toMatch(/Tap steps in its row/);
  });

  it('opens a song by its title', () => {
    expect(read('open warehouse')).toEqual({
      command: { kind: 'openSong', presetId: 'warehouse' },
      reply: 'Opened Warehouse. Pick Song, then Play.',
    });
  });

  it('starts a lesson by its number, and only one there is', () => {
    expect(read('lesson 3')).toEqual({
      command: { kind: 'startLesson', lesson: 2 },
      reply: 'Lesson 3: Hi-hats and the loop.',
    });
    expect(read('lesson 99')).toBeUndefined();
    expect(read('lesson 0')).toBeUndefined();
  });

  it('leaves a question, an unknown sound or song, and an empty add to the answers', () => {
    expect(read('what is a chord?')).toBeUndefined();
    expect(read('add a dragon')).toBeUndefined();
    expect(read('open the fridge')).toBeUndefined();
    expect(read('add a channel')).toBeUndefined();
    expect(read('I want to know what a chord is')).toBeUndefined();
  });
});
