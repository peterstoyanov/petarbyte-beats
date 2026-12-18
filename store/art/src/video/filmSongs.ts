import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { requirePatternName } from '@/domain/song/ids';
import { stepCount } from '@/domain/song/limits';
import { emptyHits } from '@/domain/song/patterns';
import { stepSeconds, swingOffsetSeconds } from '@/domain/song/timing';
import type { Pattern, Song } from '@/domain/song/types';
import { OVERTURE_BEAT_CODE } from '@/features/start/overtureBeat';
import { findPreset } from '@/presets/catalog';
import { openPreset } from '@/presets/openPreset';

import type { FilmSong } from './clips';
import { loopBars, type SongPart } from './film';
import type { StepTiming } from './playheadSync';

/** A step that swing plays late: the second of each pair. */
const SWUNG_STEP = 1;
/** The pattern a song ends on in the film: its first step, alone, left to ring. */
const ENDING = requirePatternName('filmEnding');

/** The film's songs, as the app opens them: the first screen's beat, and one from the library. */
export const loadFilmSongs = (): Record<FilmSong, Song> => {
  const overture = parseSongCode(OVERTURE_BEAT_CODE);
  if (overture.status === 'failed') throw new Error("The first screen's beat does not read.");
  const library = findPreset('boom-bap');
  if (library === undefined) throw new Error('The library has no "boom-bap".');
  return { overture: overture.song, 'boom-bap': openPreset(library) };
};

/** How a song steps, for lining a recording of it up with it. */
export const stepTimingOf = (song: Song): StepTiming => ({
  stepSeconds: stepSeconds(song.bpm),
  swingSeconds: swingOffsetSeconds(song, SWUNG_STEP),
  loopSteps: stepCount(song.patterns[0].bars),
});

/**
 * The song as the film plays it: its beat played round as often as the film's bars need, from the
 * start, and for the film's last song its first step once more to end on.
 */
export const arrangedForFilm = (song: Song, part: SongPart): Song => {
  const [beat] = song.patterns;
  const timesRound = Math.ceil(part.bars / loopBars(song));
  const order = Array.from({ length: timesRound }, () => beat.name);
  if (!part.endsOnDownbeat) return { ...song, arrangement: order };
  return {
    ...song,
    patterns: [beat, endingOf(beat)],
    arrangement: [...order, ENDING],
  };
};

/** A bar with only the pattern's first step: its drums and the notes it starts. */
const endingOf = (pattern: Pattern): Pattern => ({
  name: ENDING,
  bars: 1,
  hits: Object.fromEntries(
    Object.entries(pattern.hits).map(([channel, steps]) => {
      const hits = emptyHits(1);
      hits[0] = steps[0] ?? 0;
      return [channel, hits];
    }),
  ),
  notes: Object.fromEntries(
    Object.entries(pattern.notes).map(([channel, notes]) => [
      channel,
      notes.filter((note) => note.step === 0),
    ]),
  ),
});
