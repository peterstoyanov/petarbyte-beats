import { useCallback, useMemo } from 'react';

import { isCodeName, requireChannelId, type ChannelId } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Channel } from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import type { YourSound } from '@/domain/sounds/yourSound';
import { yourSoundLabel } from '@/domain/sounds/yourSoundName';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import type { RenameRefusal } from '@/features/studio/patterns/RenameDialog';
import type { ChannelEditor } from '@/features/studio/useChannelEdits';

import { CHANNEL_MESSAGES } from './channelMessages';

type ChannelActionsSpec = {
  readonly editor: Pick<
    ChannelEditor,
    'addChannel' | 'addYourSound' | 'renameChannel' | 'deleteChannel'
  >;
  readonly hear: (channel: Channel) => void;
  readonly openInRoll: (channel: Channel) => void;
  readonly closePanel: () => void;
  readonly followRename: (from: ChannelId, to: ChannelId) => void;
  readonly tell: (message: string) => void;
};

export type ChannelActions = {
  /** Adds a channel with a sound, plays it, and opens an instrument's notes, as the web studio. */
  readonly add: (sound: SoundId) => void;
  /** Adds a channel playing a sound of your own, as add does with one of the app's sounds. */
  readonly addYours: (sound: YourSound) => void;
  readonly rename: (channelId: ChannelId, text: string) => RenameRefusal | undefined;
  /** Deletes a channel, closes its panel and says that undo brings it back. */
  readonly remove: (channelId: ChannelId) => void;
};

/** The studio's answers to adding, renaming and deleting a channel. */
export const useChannelActions = ({
  editor,
  hear,
  openInRoll,
  closePanel,
  followRename,
  tell,
}: ChannelActionsSpec): ChannelActions => {
  const { addChannel, addYourSound, renameChannel, deleteChannel } = editor;
  const words = useMessages(CHANNEL_MESSAGES);
  const { locale } = useLanguage();
  /** What the studio says when a song has as many channels as it can, as the web studio does. */
  const full = words.full(SONG_LIMITS.maxChannels);

  const add = useCallback(
    (sound: SoundId) => {
      const channel = addChannel(sound);
      if (channel === undefined) return tell(full);
      hear(channel);
      tell(words.added(soundLabelIn(sound, locale), channel.id));
      openInRoll(channel);
    },
    [addChannel, hear, tell, openInRoll, full, words, locale],
  );

  const addYours = useCallback(
    (sound: YourSound) => {
      const channel = addYourSound(sound);
      if (channel === undefined) return tell(full);
      hear(channel);
      tell(words.added(yourSoundLabel(sound.name), channel.id));
      openInRoll(channel);
    },
    [addYourSound, hear, tell, openInRoll, full, words],
  );

  const rename = useCallback(
    (channelId: ChannelId, text: string): RenameRefusal | undefined => {
      const status = renameChannel(channelId, text);
      if (status !== 'renamed') return status;
      const name = text.trim();
      if (isCodeName(name)) followRename(channelId, requireChannelId(name));
      return undefined;
    },
    [renameChannel, followRename],
  );

  const remove = useCallback(
    (channelId: ChannelId) => {
      deleteChannel(channelId);
      closePanel();
      tell(words.deleted(channelId));
    },
    [deleteChannel, closePanel, tell, words],
  );

  return useMemo(() => ({ add, addYours, rename, remove }), [add, addYours, rename, remove]);
};
