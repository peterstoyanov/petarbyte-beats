import { addChannel } from '@/domain/editing/channelEdits';
import { withPattern } from '@/domain/editing/patternEdits';
import type { MidiNote } from '@/domain/music/notes';
import type { ChannelId } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import type { Channel, DrumStep, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, isInstrumentId, type DrumId, type SoundId } from '@/domain/sounds/catalog';

/** The beat as the lessons read and change it: drums by their sound, hits, notes and chords. */

const HIT: DrumStep = 1;
const NOTE_VELOCITY = 0.8;

export const drumWith = (song: Song, isSound: (sound: DrumId) => boolean) =>
  song.channels.find((channel) => channel.kind === 'drum' && isSound(channel.sound));

export const instruments = (song: Song) =>
  song.channels.filter((channel) => channel.kind === 'instrument');

const hitsOf = (pattern: Pattern, channel: Channel | undefined): readonly DrumStep[] =>
  channel === undefined ? [] : (pattern.hits[channel.id] ?? []);

export const hitCount = (pattern: Pattern, channel: Channel | undefined): number =>
  hitsOf(pattern, channel).filter((hit) => hit > 0).length;

export const hasHitsOn = (
  pattern: Pattern,
  channel: Channel | undefined,
  steps: readonly Steps[],
) => {
  const hits = hitsOf(pattern, channel);
  return steps.every((step) => (hits[step] ?? 0) > 0);
};

export const notesOf = (pattern: Pattern, channel: Channel): readonly Note[] =>
  pattern.notes[channel.id] ?? [];

export const notesStartingOn = (pattern: Pattern, channel: Channel, step: Steps): readonly Note[] =>
  notesOf(pattern, channel).filter((note) => note.step === step);

export const isAnyDrum = () => true;
export const isClapOrSnare = (sound: DrumId) => /clap|snare/.test(sound);
export const isHat = (sound: DrumId) => sound.includes('hat');
export const isBass = (sound: SoundId) =>
  isInstrumentId(sound) && INSTRUMENTS[sound].group === 'Bass';

export const withSound = (song: Song, sound: SoundId): Song => {
  const added = addChannel(song, sound);
  return added.status === 'added' ? added.song : song;
};

export const withHits = (
  song: Song,
  pattern: Pattern,
  channelId: ChannelId | undefined,
  steps: readonly Steps[],
): Song => {
  if (channelId === undefined) return song;
  return withPattern(song, pattern.name, (current) => {
    const hits = current.hits[channelId];
    if (hits === undefined) return current;
    const hit = hits.map((value, step) => (steps.includes(step) ? HIT : value));
    return { ...current, hits: { ...current.hits, [channelId]: hit } };
  });
};

export const withChord = (
  song: Song,
  pattern: Pattern,
  channelId: ChannelId | undefined,
  chord: { readonly step: Steps; readonly length: Steps; readonly midis: readonly MidiNote[] },
): Song => {
  if (channelId === undefined) return song;
  return withPattern(song, pattern.name, (current) => {
    const kept = (current.notes[channelId] ?? []).filter((note) => note.step !== chord.step);
    const added = chord.midis.map((midi) => ({
      step: chord.step,
      length: chord.length,
      midi,
      velocity: NOTE_VELOCITY,
    }));
    return { ...current, notes: { ...current.notes, [channelId]: [...kept, ...added] } };
  });
};

/** The song after a sound is added if it has none like it, with the channel to change next. */
export const ensureDrum = (song: Song, isSound: (sound: DrumId) => boolean, sound: DrumId) => {
  const withIt = drumWith(song, isSound) === undefined ? withSound(song, sound) : song;
  return { song: withIt, channel: drumWith(withIt, isSound) };
};
