import { renderSong } from '@/audio/export/renderSong';
import { NO_RECORDINGS } from '@/audio/recordings/recordingBank';
import { renderPlan } from '@/domain/export/renderPlan';
import type { Song } from '@/domain/song/types';

import type { FilmSong } from './clips';
import { FADE_OUT_SECONDS, type Film, type SongPart } from './film';
import { arrangedForFilm } from './filmSongs';

/** YouTube's rate for sound, and the film's. */
export const SAMPLE_RATE = 48_000;
const STEREO = 2;
/** A song cut off for the next fades out over this long after the cut, too short to hear as one. */
const CUT_FADE_SECONDS = 0.03;
/** The loudest moment is set this far below full scale, so no player clips it. */
const PEAK_DECIBELS = -1;

/**
 * The film's sound: each song rendered as the app renders it, from its first step, and laid on the
 * film at its place. A song gives way to the next on the downbeat; the last rings out and fades with
 * the picture.
 */
export const renderSoundtrack = async (
  film: Film,
  songs: Readonly<Record<FilmSong, Song>>,
): Promise<AudioBuffer> => {
  const mix = new OfflineAudioContext({
    numberOfChannels: STEREO,
    length: Math.ceil(film.seconds * SAMPLE_RATE),
    sampleRate: SAMPLE_RATE,
  });
  const rendered = await Promise.all(
    film.songs.map(async (part) => ({ part, ...(await renderPart(mix, part, songs[part.song])) })),
  );
  rendered.forEach(({ part, sound, firstStepAt }, index) => {
    const end = film.songs[index + 1]?.start ?? film.seconds;
    lay({ mix, sound, from: firstStepAt, at: part.start, until: end, film });
  });
  return normalized(await mix.startRendering());
};

/** A song rendered for its part of the film, and where in the sound its first step falls. */
const renderPart = async (mix: BaseAudioContext, part: SongPart, song: Song) => {
  const arranged = arrangedForFilm(song, part);
  const { channels, sampleRate } = await renderSong(arranged, { recordingSource: NO_RECORDINGS });
  const [left] = channels;
  if (left === undefined) throw new Error(`The ${part.song} rendered no sound.`);
  const sound = mix.createBuffer(channels.length, left.length, sampleRate);
  channels.forEach((samples, channel) => sound.getChannelData(channel).set(samples));
  // The render starts a little before the first step, so the step is never cut.
  const firstStepAt = renderPlan(arranged).steps[0]?.time ?? 0;
  return { sound, firstStepAt };
};

/** Plays a sound on the film from its first step at a time, fading it out where it ends. */
const lay = ({
  mix,
  sound,
  from,
  at,
  until,
  film,
}: {
  readonly mix: OfflineAudioContext;
  readonly sound: AudioBuffer;
  readonly from: number;
  readonly at: number;
  readonly until: number;
  readonly film: Film;
}) => {
  const source = new AudioBufferSourceNode(mix, { buffer: sound });
  const level = new GainNode(mix);
  source.connect(level).connect(mix.destination);
  const isLast = until >= film.seconds;
  const fadeFrom = isLast ? film.seconds - FADE_OUT_SECONDS : until;
  const fadeTo = isLast ? film.seconds : until + CUT_FADE_SECONDS;
  level.gain.setValueAtTime(1, fadeFrom);
  level.gain.linearRampToValueAtTime(0, fadeTo);
  source.start(at, from, fadeTo - at);
};

/** The sound made louder or quieter so its loudest moment sits just under full scale. */
const normalized = (sound: AudioBuffer): AudioBuffer => {
  const channels = Array.from({ length: sound.numberOfChannels }, (_, channel) =>
    sound.getChannelData(channel),
  );
  const peak = Math.max(...channels.map((samples) => samples.reduce(louder, 0)));
  if (peak === 0) throw new Error('The film has no sound.');
  const gain = 10 ** (PEAK_DECIBELS / 20) / peak;
  channels.forEach((samples) =>
    samples.forEach((sample, index) => (samples[index] = sample * gain)),
  );
  return sound;
};

const louder = (peak: number, sample: number) => Math.max(peak, Math.abs(sample));
