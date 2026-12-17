import { OfflineAudioContext } from 'react-native-audio-api';

import { MixingDesk } from '@/audio/mixingDesk';
import { playEvent, type Instruments } from '@/audio/player/playEvent';
import { RecordingBank, type RecordingSource } from '@/audio/recordings/recordingBank';
import { SampleBank } from '@/audio/samples/sampleBank';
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
 * instruments as playback, as the web studio's WAV export does. The recorded sounds load first;
 * if they fail to, the piano is silent and any other plays its recipe, as when the song plays. The sounds recorded
 * on the phone play in place of their drums, as they do when the song plays.
 */
export const renderSong = async (
  song: Song,
  { editedPatternIndex = 0, recordingSource }: RenderSpec,
): Promise<RenderedSound> => {
  const plan = renderPlan(song, editedPatternIndex);
  const context = new OfflineAudioContext({
    numberOfChannels: STEREO,
    length: Math.ceil(plan.seconds * SAMPLE_RATE),
    sampleRate: SAMPLE_RATE,
  });
  const instruments = await instrumentsFor(context, song, recordingSource);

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

type RenderSpec = {
  /** The pattern on screen, which a song without an arrangement plays. */
  readonly editedPatternIndex?: number;
  readonly recordingSource: RecordingSource;
};

const instrumentsFor = async (
  context: OfflineAudioContext,
  song: Song,
  recordingSource: RecordingSource,
): Promise<Instruments> => {
  const desk = new MixingDesk(context);
  desk.applySong(song);
  desk.applyChannels(song.channels);
  const samples = new SampleBank(context);
  // A piano that fails to load is silent in the file, as it is when the song plays.
  await samples.loadFor(song);
  const recordings = new RecordingBank(context, recordingSource);
  // A recording that is gone leaves its drum playing, as it does when the song plays.
  await recordings.loadFor(song);
  return { context, desk, samples, recordings, hiHatChoke: new HiHatChoke() };
};
