import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, OfflineAudioContext } from 'react-native-audio-api';

import { renderSong } from '@/audio/export/renderSong';
import { NO_RECORDINGS } from '@/audio/recordings/recordingBank';
import * as drumKit from '@/audio/sounds/drums/drumKit';

import { songFrom } from '../../domain/editing/songFrom';

describe('renderSong', () => {
  it('plays every hit of the loops through the drums, and gives back the sound', async () => {
    const hit = jest.spyOn(drumKit, 'playDrumHit');
    const song = songFrom(
      'var song = new Song(bpm: 120);',
      'var kick = song.Drum(Drums.Kick808, "x...x...x...x...");',
    );
    const sound = await renderSong(song, { recordingSource: NO_RECORDINGS });
    // Four hits a bar, four times over.
    expect(hit).toHaveBeenCalledTimes(16);
    expect(sound.sampleRate).toBe(44_100);
    expect(sound.channels.length).toBeGreaterThan(0);
    hit.mockRestore();
  });

  it('plays a recording in place of its drum, and the drum when the recording is gone', async () => {
    const hit = jest.spyOn(drumKit, 'playDrumHit');
    const song = songFrom(
      'var song = new Song(bpm: 120);',
      'var low = song.Drum(Drums.Kick808, "x...x...x...x...");',
      'var tick = song.Drum(Drums.Hat808, "..x...x...x...x.");',
      'low.Recording = "low-1";',
      'tick.Recording = "tick-1";',
    );
    const decode = jest
      .spyOn(OfflineAudioContext.prototype, 'decodeAudioData')
      .mockImplementation((uri) =>
        uri === 'file:///low-1.wav'
          ? Promise.resolve(new AudioBuffer({ length: 4410, sampleRate: 44_100 }))
          : Promise.reject(new Error('The file is gone.')),
      );
    await renderSong(song, {
      recordingSource: { ...NO_RECORDINGS, hitUri: (name) => `file:///${name}.wav` },
    });
    // Only the hat, whose recording is gone, plays as a drum: four hits, four times over.
    expect(hit).toHaveBeenCalledTimes(16);
    expect(hit.mock.calls.every(([{ hit: drum }]) => drum.channel.id === 'tick')).toBe(true);
    hit.mockRestore();
    decode.mockRestore();
  });
});
