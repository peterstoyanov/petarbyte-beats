import { OfflineAudioContext } from 'react-native-audio-api';

import { MixingDesk } from '@/audio/mixingDesk';
import { PianoSampler } from '@/audio/piano/pianoSampler';
import { playEvent, type Instruments } from '@/audio/player/playEvent';
import { HiHatChoke } from '@/audio/sounds/hiHatChoke';
import { renderPlan } from '@/domain/export/renderPlan';
import type { RenderedSound } from '@/domain/export/wavFile';
import { eventsOfStep } from '@/domain/playback/scheduleSteps';
import type { Song } from '@/domain/song/types';

/** CD quality, as the web studio renders. */
const SAMPLE_RATE = 44_100;
const STEREO = 2;

/**
 * Renders the song to sound, faster than it plays, through the same mixing desk, drums and
 * instruments as playback, as the web studio's WAV export does. The piano's recordings load
 * first; if they fail to, the piano is silent, as it is when the song plays.
 */
export const renderSong = async (song: Song, editedPatternIndex = 0): Promise<RenderedSound> => {
  const plan = renderPlan(song, editedPatternIndex);
  const context = new OfflineAudioContext({
    numberOfChannels: STEREO,
    length: Math.ceil(plan.seconds * SAMPLE_RATE),
    sampleRate: SAMPLE_RATE,
  });
  const instruments = await instrumentsFor(context, song);

  for (const { pattern, step, time } of plan.steps) {
    for (const event of eventsOfStep({ song, pattern, step, isMetronomeOn: false })) {
      playEvent({ instruments, event, time, bpm: song.bpm });
    }
  }

  const rendered = await context.startRendering();
  return {
    channels: Array.from({ length: rendered.numberOfChannels }, (_, channel) =>
      rendered.getChannelData(channel),
    ),
    sampleRate: rendered.sampleRate,
  };
};

const instrumentsFor = async (context: OfflineAudioContext, song: Song): Promise<Instruments> => {
  const desk = new MixingDesk(context);
  desk.applySong(song);
  desk.applyChannels(song.channels);
  const piano = new PianoSampler(context);
  if (song.channels.some((channel) => channel.sound === 'piano')) {
    // A piano that fails to load is silent in the file, as it is when the song plays.
    await piano.load().catch(() => {});
  }
  return { context, desk, piano, hiHatChoke: new HiHatChoke() };
};
