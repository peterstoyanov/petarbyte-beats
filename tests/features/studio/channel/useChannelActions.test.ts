import { describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import { requireChannelId, requireRecordingName } from '@/domain/song/ids';
import { useChannelActions } from '@/features/studio/channel/useChannelActions';
import type { ChannelEditor } from '@/features/studio/useChannelEdits';

import { songFrom } from '../../../domain/editing/songFrom';

const [CLAP] = songFrom('var song = new Song();', 'var clap = song.Drum(Drums.Clap);').channels;
const CLAP_ID = requireChannelId('clap');

const renderActions = (
  editor: Pick<ChannelEditor, 'addChannel' | 'addYourSound' | 'renameChannel' | 'deleteChannel'>,
) => {
  const spies = {
    hear: jest.fn(),
    openInRoll: jest.fn(),
    closePanel: jest.fn(),
    followRename: jest.fn(),
    tell: jest.fn(),
  };
  return renderHook(() => useChannelActions({ editor, ...spies })).then((view) => ({
    ...view,
    ...spies,
  }));
};

const editorWith = (overrides: Partial<ChannelEditor>) => ({
  addChannel: () => undefined,
  addYourSound: () => undefined,
  renameChannel: () => 'renamed' as const,
  deleteChannel: () => {},
  ...overrides,
});

describe('useChannelActions', () => {
  it('says so, and plays nothing, when the song has as many channels as it can', async () => {
    const { result, tell, hear } = await renderActions(editorWith({}));
    result.current.add('clap');
    expect(tell).toHaveBeenCalledWith('24 channels at most.');
    expect(hear).not.toHaveBeenCalled();
  });

  it('plays a channel it adds and names it', async () => {
    const { result, tell, hear, openInRoll } = await renderActions(
      editorWith({ addChannel: () => CLAP }),
    );
    result.current.add('clap');
    expect(hear).toHaveBeenCalledWith(CLAP);
    expect(openInRoll).toHaveBeenCalledWith(CLAP);
    expect(tell).toHaveBeenCalledWith('Added Clap as "clap".');
  });

  it('adds a channel playing a sound of your own, and says so by its name', async () => {
    const sound = { form: 'hit', name: requireRecordingName('door-slam') } as const;
    const addYourSound = jest.fn<ChannelEditor['addYourSound']>(() => CLAP);
    const { result, tell, hear, openInRoll } = await renderActions(editorWith({ addYourSound }));
    result.current.addYours(sound);
    expect(addYourSound).toHaveBeenCalledWith(sound);
    expect(hear).toHaveBeenCalledWith(CLAP);
    expect(openInRoll).toHaveBeenCalledWith(CLAP);
    expect(tell).toHaveBeenCalledWith('Added Door slam as "clap".');
  });

  it('says so when there is no room for a sound of your own', async () => {
    const { result, tell, hear } = await renderActions(editorWith({}));
    result.current.addYours({ form: 'hit', name: requireRecordingName('door-slam') });
    expect(tell).toHaveBeenCalledWith('24 channels at most.');
    expect(hear).not.toHaveBeenCalled();
  });

  it('follows a renamed channel, and passes a refusal on', async () => {
    const { result, followRename } = await renderActions(editorWith({}));
    expect(result.current.rename(CLAP_ID, ' snap ')).toBeUndefined();
    expect(followRename).toHaveBeenCalledWith(CLAP_ID, 'snap');

    const refusing = await renderActions(editorWith({ renameChannel: () => 'taken' }));
    expect(refusing.result.current.rename(CLAP_ID, 'kick')).toBe('taken');
    expect(refusing.followRename).not.toHaveBeenCalled();
  });
});
