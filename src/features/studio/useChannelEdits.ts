import { useMemo, type RefObject } from 'react';

import { addChannel, addYourSound } from '@/domain/editing/channelEdits';
import {
  changeSound,
  playYourSound,
  deleteChannel,
  renameChannel,
  setChannelSetting,
  type ChannelRenamed,
  type ChannelSetting,
} from '@/domain/editing/channelSettingsEdits';
import type { ChannelId } from '@/domain/song/ids';
import type { Channel, Song } from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import type { YourSound } from '@/domain/sounds/yourSound';

/** A new value for one of a channel's settings. */
export type ChannelSettingChange = {
  readonly channelId: ChannelId;
  readonly setting: ChannelSetting;
  readonly value: number;
};

/** The edits the studio makes to the song's channels. */
export type ChannelEditor = {
  /** Adds a channel playing a sound; the channel added, or undefined when the song is full. */
  readonly addChannel: (sound: SoundId) => Channel | undefined;
  readonly renameChannel: (channelId: ChannelId, text: string) => ChannelRenamed['status'];
  readonly changeSound: (channelId: ChannelId, sound: SoundId) => void;
  /** Adds a channel playing a sound of your own; the channel added, or undefined when full. */
  readonly addYourSound: (sound: YourSound) => Channel | undefined;
  /** Makes a channel play a sound of your own in place of its own sound. */
  readonly playYourSound: (channelId: ChannelId, sound: YourSound) => void;
  readonly deleteChannel: (channelId: ChannelId) => void;
  /** Sets one of a channel's settings; changes made by one gesture undo as one. */
  readonly setChannelSetting: (change: ChannelSettingChange, gesture?: number) => void;
};

/**
 * The channel edits, over the song editor's way of recording an edit and the song as last drawn,
 * which tells an edit how it went before the song is drawn again.
 */
export const useChannelEdits = (
  setSong: (change: (latest: Song) => Song, mergingKind?: string) => void,
  shownSong: RefObject<Song>,
): ChannelEditor =>
  useMemo(
    () => ({
      addChannel: (sound: SoundId) => {
        const result = addChannel(shownSong.current, sound);
        if (result.status !== 'added') return undefined;
        setSong((latest) => {
          const again = addChannel(latest, sound);
          return again.status === 'added' ? again.song : latest;
        });
        return result.song.channels.find((channel: Channel) => channel.id === result.channelId);
      },
      addYourSound: (sound: YourSound) => {
        const result = addYourSound(shownSong.current, sound);
        if (result.status !== 'added') return undefined;
        setSong((latest) => {
          const again = addYourSound(latest, sound);
          return again.status === 'added' ? again.song : latest;
        });
        return result.song.channels.find((channel: Channel) => channel.id === result.channelId);
      },
      playYourSound: (channelId: ChannelId, sound: YourSound) =>
        setSong((latest) =>
          playYourSound(
            latest,
            channelId,
            sound.name,
            sound.form === 'instrument' ? sound.releaseSeconds : undefined,
          ),
        ),
      renameChannel: (channelId: ChannelId, text: string) => {
        const result = renameChannel(shownSong.current, channelId, text);
        if (result.status === 'renamed') {
          setSong((latest) => {
            const again = renameChannel(latest, channelId, text);
            return again.status === 'renamed' ? again.song : latest;
          });
        }
        return result.status;
      },
      changeSound: (channelId: ChannelId, sound: SoundId) =>
        setSong((latest) => changeSound(latest, channelId, sound)),
      deleteChannel: (channelId: ChannelId) =>
        setSong((latest) => deleteChannel(latest, channelId)),
      setChannelSetting: ({ channelId, setting, value }: ChannelSettingChange, gesture?: number) =>
        setSong(
          (latest) => setChannelSetting(latest, channelId, setting, value),
          gesture === undefined ? undefined : settingGesture(channelId, setting, gesture),
        ),
    }),
    [setSong, shownSong],
  );

/** The merging kind of one gesture on one control, so a whole drag undoes as one. */
const settingGesture = (channelId: ChannelId, setting: ChannelSetting, gesture: number): string =>
  `setting:${channelId}:${setting.kind === 'release' ? 'release' : setting.setting}:${gesture}`;
