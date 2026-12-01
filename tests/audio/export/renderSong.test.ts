import { describe, expect, it, jest } from '@jest/globals';

import { renderSong } from '@/audio/export/renderSong';
import * as drumKit from '@/audio/sounds/drums/drumKit';

import { songFrom } from '../../domain/editing/songFrom';

describe('renderSong', () => {
  it('plays every hit of the loops through the drums, and gives back the sound', async () => {
    const hit = jest.spyOn(drumKit, 'playDrumHit');
    const song = songFrom(
      'var song = new Song(bpm: 120);',
      'var kick = song.Drum(Drums.Kick808, "x...x...x...x...");',
    );
    const sound = await renderSong(song);
    // Four hits a bar, four times over.
    expect(hit).toHaveBeenCalledTimes(16);
    expect(sound.sampleRate).toBe(44_100);
    expect(sound.channels.length).toBeGreaterThan(0);
    hit.mockRestore();
  });
});
