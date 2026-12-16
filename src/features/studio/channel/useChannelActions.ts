import { useCallback, useMemo } from 'react';

import { isCodeName, requireChannelId, type ChannelId } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Channel } from '@/domain/song/types';
import { soundLabel, type SoundId } from '@/domain/sounds/catalog';
import type { RenameRefusal } from '@/features/studio/patterns/RenameDialog';
import type { ChannelEditor } from '@/features/studio/useChannelEdits';

/** What the studio says when a song has as many channels as it can, as the web studio does. */
export const CHANNELS_FULL = `${SONG_LIMITS.maxChannels} channels at most.`;

type ChannelActionsSpec = {
  readonly editor: Pick<ChannelEditor, 'addChannel' | 'renameChannel' | 'deleteChannel'>;
  readonly hear: (channel: Channel) => void;
  readonly openInRoll: (channel: Channel) => void;
  readonly closePanel: () => void;
  readonly followRename: (from: ChannelId, to: ChannelId) => void;
  readonly tell: (message: string) => void;
};

export type ChannelActions = {
  /** Adds a channel with a sound, plays it, and opens an instrument's notes, as the web studio. */
  readonly add: (sound: SoundId) => void;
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
  const { addChannel, renameChannel, deleteChannel } = editor;

  const add = useCallback(
    (sound: SoundId) => {
      const channel = addChannel(sound);
      if (channel === undefined) return tell(CHANNELS_FULL);
      hear(channel);
      tell(`Added ${soundLabel(sound)} as "${channel.id}".`);
      openInRoll(channel);
    },
    [addChannel, hear, tell, openInRoll],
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
      tell(`Deleted ${channelId}. Undo brings it back.`);
    },
    [deleteChannel, closePanel, tell],
  );

  return useMemo(() => ({ add, rename, remove }), [add, rename, remove]);
};
