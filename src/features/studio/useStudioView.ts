import { useCallback, useMemo, useState } from 'react';

import type { ChannelId } from '@/domain/song/ids';
import type { Channel, InstrumentChannel } from '@/domain/song/types';

import type { StudioView } from './StudioTabs';

export type StudioViewState = {
  readonly view: StudioView;
  readonly showView: (view: StudioView) => void;
  readonly instruments: readonly InstrumentChannel[];
  /** The instrument the piano roll shows: the one picked last, or the first one. */
  readonly rollChannel: InstrumentChannel | undefined;
  readonly pickRollChannel: (channelId: ChannelId) => void;
  /** Opens an instrument's notes in the piano roll, as a tap on its name does in the web studio. */
  readonly openInRoll: (channel: Channel) => void;
};

/** Which view the studio shows, and whose notes its piano roll shows. */
export const useStudioView = (channels: readonly Channel[]): StudioViewState => {
  const [view, setView] = useState<StudioView>('rack');
  const [pickedId, setPickedId] = useState<ChannelId | undefined>(undefined);
  const instruments = useMemo(
    () => channels.filter((channel): channel is InstrumentChannel => channel.kind === 'instrument'),
    [channels],
  );
  const rollChannel = instruments.find((channel) => channel.id === pickedId) ?? instruments[0];

  const openInRoll = useCallback((channel: Channel) => {
    if (channel.kind !== 'instrument') return;
    setPickedId(channel.id);
    setView('roll');
  }, []);

  return {
    view,
    showView: setView,
    instruments,
    rollChannel,
    pickRollChannel: setPickedId,
    openInRoll,
  };
};
