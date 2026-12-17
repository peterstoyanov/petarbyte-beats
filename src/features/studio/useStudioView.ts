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
  /** The channel whose panel is open, if one is and the song still has it. */
  readonly panelChannel: Channel | undefined;
  readonly openPanel: (channelId: ChannelId) => void;
  readonly closePanel: () => void;
  /** The channel whose line of code shows under the beat: the one touched last, or the first. */
  readonly focusedId: ChannelId | undefined;
  readonly focus: (channelId: ChannelId) => void;
  /** Keeps the piano roll, the panel and the code under the beat on a renamed channel. */
  readonly followRename: (from: ChannelId, to: ChannelId) => void;
};

/**
 * Which view the studio shows, whose notes its piano roll shows and whose panel is open. Until a
 * view is picked it shows the one it is given, which may come in after the studio opens.
 */
export const useStudioView = (
  channels: readonly Channel[],
  firstView: StudioView = 'rack',
): StudioViewState => {
  const [pickedView, setView] = useState<StudioView | undefined>(undefined);
  const view = pickedView ?? firstView;
  const [pickedId, setPickedId] = useState<ChannelId | undefined>(undefined);
  const instruments = useMemo(
    () => channels.filter((channel): channel is InstrumentChannel => channel.kind === 'instrument'),
    [channels],
  );
  const rollChannel = instruments.find((channel) => channel.id === pickedId) ?? instruments[0];
  const [panelId, setPanelId] = useState<ChannelId | undefined>(undefined);
  const panelChannel = channels.find((channel) => channel.id === panelId);
  const [touchedId, setTouchedId] = useState<ChannelId | undefined>(undefined);
  const focusedId = (channels.find((channel) => channel.id === touchedId) ?? channels[0])?.id;

  const openInRoll = useCallback((channel: Channel) => {
    if (channel.kind !== 'instrument') return;
    setPickedId(channel.id);
    setView('roll');
  }, []);

  const closePanel = useCallback(() => setPanelId(undefined), []);
  const followRename = useCallback((from: ChannelId, to: ChannelId) => {
    setPickedId((picked) => (picked === from ? to : picked));
    setPanelId((open) => (open === from ? to : open));
    setTouchedId((touched) => (touched === from ? to : touched));
  }, []);

  return {
    view,
    showView: setView,
    instruments,
    rollChannel,
    pickRollChannel: setPickedId,
    openInRoll,
    panelChannel,
    openPanel: setPanelId,
    closePanel,
    focusedId,
    focus: setTouchedId,
    followRename,
  };
};
