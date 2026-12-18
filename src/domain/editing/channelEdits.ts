import { createChannel } from '@/domain/song/channels';
import type { ChannelId } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import { emptyHits } from '@/domain/song/patterns';
import type { Channel, Pattern, Song } from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import { standInFor, type YourSound } from '@/domain/sounds/yourSound';

import { newChannelId } from './channelNames';
import { playYourSound } from './channelSettingsEdits';
import { mapPatterns } from './patternEdits';

export type AddChannelResult =
  | { readonly status: 'added'; readonly song: Song; readonly channelId: ChannelId }
  | { readonly status: 'full' };

/**
 * Adds a channel with a sound, named after it, with an empty track in every pattern. A song has
 * at most SONG_LIMITS.maxChannels channels.
 */
export const addChannel = (song: Song, sound: SoundId): AddChannelResult => {
  if (song.channels.length >= SONG_LIMITS.maxChannels) return { status: 'full' };

  const channel = createChannel(newChannelId(song, sound), sound);
  return {
    status: 'added',
    song: {
      ...song,
      channels: [...song.channels, channel],
      patterns: mapPatterns(song, (pattern) => withEmptyTrack(pattern, channel)),
    },
    channelId: channel.id,
  };
};

/**
 * Adds a channel that plays a sound of your own, with the app's sound that stands in for it where
 * it cannot go: a drum for a hit, an instrument for an instrument.
 */
export const addYourSound = (song: Song, sound: YourSound): AddChannelResult => {
  const added = addChannel(song, standInFor(sound));
  if (added.status !== 'added') return added;
  const releaseSeconds = sound.form === 'instrument' ? sound.releaseSeconds : undefined;
  return {
    ...added,
    song: playYourSound(added.song, added.channelId, sound.name, releaseSeconds),
  };
};

const withEmptyTrack = (pattern: Pattern, channel: Channel): Pattern =>
  channel.kind === 'drum'
    ? { ...pattern, hits: { ...pattern.hits, [channel.id]: emptyHits(pattern.bars) } }
    : { ...pattern, notes: { ...pattern.notes, [channel.id]: [] } };
