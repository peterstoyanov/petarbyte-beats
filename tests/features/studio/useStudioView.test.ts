import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { renameChannel } from '@/domain/editing/channelSettingsEdits';
import { requireChannelId } from '@/domain/song/ids';
import type { Channel } from '@/domain/song/types';
import { useStudioView } from '@/features/studio/useStudioView';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808);',
  'var bass = song.Instrument(Instruments.SubBass);',
  'var lead = song.Instrument(Instruments.Pluck);',
);
const LEAD = requireChannelId('lead');

const renderView = () =>
  renderHook(({ channels }: { channels: readonly Channel[] }) => useStudioView(channels), {
    initialProps: { channels: SONG.channels },
  });

describe('useStudioView', () => {
  it("opens an instrument's notes in the roll, and the roll shows the first one until then", async () => {
    const { result } = await renderView();
    expect(result.current.rollChannel?.id).toBe('bass');
    const lead = SONG.channels.find((channel) => channel.id === LEAD);
    if (lead === undefined) throw new Error('The song has no lead.');
    await act(() => result.current.openInRoll(lead));
    expect(result.current.view).toBe('roll');
    expect(result.current.rollChannel?.id).toBe('lead');
  });

  it('opens and closes a channel panel, and loses it with the channel', async () => {
    const { result, rerender } = await renderView();
    await act(() => result.current.openPanel(requireChannelId('kick')));
    expect(result.current.panelChannel?.id).toBe('kick');
    await act(() => result.current.closePanel());
    expect(result.current.panelChannel).toBeUndefined();

    await act(() => result.current.openPanel(requireChannelId('kick')));
    await rerender({ channels: SONG.channels.filter((channel) => channel.id !== 'kick') });
    expect(result.current.panelChannel).toBeUndefined();
  });

  it('stays on a channel that is renamed', async () => {
    const { result, rerender } = await renderView();
    await act(() => result.current.pickRollChannel(LEAD));
    await act(() => result.current.openPanel(LEAD));

    const renamed = renameChannel(SONG, LEAD, 'hook');
    if (renamed.status !== 'renamed') throw new Error('The lead should have been renamed.');
    await act(() => result.current.followRename(LEAD, requireChannelId('hook')));
    await rerender({ channels: renamed.song.channels });
    expect(result.current.rollChannel?.id).toBe('hook');
    expect(result.current.panelChannel?.id).toBe('hook');
  });
});
