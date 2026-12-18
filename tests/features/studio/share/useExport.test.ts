import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import * as rendering from '@/audio/export/renderSong';
import { useExport } from '@/features/studio/share/useExport';
import { copyText } from '@/platform/clipboard';
import { shareFile, SharingUnavailableError } from '@/platform/shareFile';

import { songFrom } from '../../../domain/editing/songFrom';

jest.mock('@/platform/clipboard', () => ({ copyText: jest.fn(() => Promise.resolve()) }));
jest.mock('@/platform/shareFile', () => ({
  ...jest.requireActual<object>('@/platform/shareFile'),
  shareFile: jest.fn(() => Promise.resolve()),
}));

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
);
const CODE = '// my beat\nvar song = new Song();';

const renderExport = async () => {
  const tell = jest.fn();
  const view = await renderHook(() =>
    useExport({ song: SONG, editedPatternIndex: 0, code: CODE, language: 'csharp', tell }),
  );
  return { ...view, tell };
};

const settle = () => act(async () => {});
const sharedFile = () => jest.mocked(shareFile).mock.lastCall?.[0];
const header = (bytes: Uint8Array | undefined) =>
  bytes === undefined ? '' : String.fromCharCode(...bytes.subarray(0, 4));

afterEach(() => {
  jest.clearAllMocks();
});

describe('useExport', () => {
  it('copies the code as shown, and a link to the web studio with it inside', async () => {
    const { result, tell } = await renderExport();
    await act(() => result.current.copyCode());
    await settle();
    expect(copyText).toHaveBeenLastCalledWith(CODE);
    expect(tell).toHaveBeenLastCalledWith('Code copied.');

    await act(() => result.current.copyLink());
    await settle();
    expect(jest.mocked(copyText).mock.lastCall?.[0]).toMatch(
      /^https:\/\/pstoyanov\.net\/studio\/beats\/#b=u/,
    );
    expect(tell).toHaveBeenLastCalledWith('Link copied. The whole beat is inside the link.');
  });

  it('copies code in another language as it is, and gives the web studio its C#', async () => {
    const tell = jest.fn();
    const python = '# my beat\nsong = Song()';
    const { result } = await renderHook(() =>
      useExport({ song: SONG, editedPatternIndex: 0, code: python, language: 'python', tell }),
    );
    await act(() => result.current.copyCode());
    await settle();
    expect(copyText).toHaveBeenLastCalledWith(python);

    await act(() => result.current.copyLink());
    await settle();
    const csharp = await renderHook(() =>
      useExport({ song: SONG, editedPatternIndex: 0, code: CODE, language: 'csharp', tell }),
    );
    const pythonLink = jest.mocked(copyText).mock.lastCall?.[0];
    await act(() => csharp.result.current.copyLink());
    await settle();
    expect(pythonLink).toBe(jest.mocked(copyText).mock.lastCall?.[0]);
  });

  it('leaves the recordings out of a link, as the web studio cannot hear them', async () => {
    const tell = jest.fn();
    const recorded = songFrom(
      'var song = new Song();',
      'var low = song.Drum(Drums.Kick808, "x...............");',
      'low.Recording = "low-1";',
    );
    const { result } = await renderHook(() =>
      useExport({ song: recorded, editedPatternIndex: 0, code: CODE, language: 'csharp', tell }),
    );
    await act(() => result.current.copyLink());
    await settle();
    const link = jest.mocked(copyText).mock.lastCall?.[0] ?? '';
    const code = Buffer.from(link.split('#b=u')[1] ?? '', 'base64url').toString();
    expect(code).toContain('Drums.Kick808');
    expect(code).not.toContain('Recording');
    expect(tell).toHaveBeenLastCalledWith(
      'Link copied. Your own sounds stay on this phone, so the web studio plays its own in their place.',
    );
  });

  it('gives the web studio its nearest sounds for the orchestra, which only the app has', async () => {
    const tell = jest.fn();
    const orchestral = songFrom(
      'var song = new Song();',
      'var tune = song.Instrument(Instruments.Violins);',
      'var low = song.Instrument(Instruments.Tuba);',
      'tune.Play(0, 4, "A4");',
    );
    const { result } = await renderHook(() =>
      useExport({ song: orchestral, editedPatternIndex: 0, code: CODE, language: 'csharp', tell }),
    );
    await act(() => result.current.copyLink());
    await settle();
    const link = jest.mocked(copyText).mock.lastCall?.[0] ?? '';
    const code = Buffer.from(link.split('#b=u')[1] ?? '', 'base64url').toString();
    expect(code).toContain('Instruments.Strings');
    expect(code).toContain('Instruments.Brass');
    expect(code).not.toContain('Violins');
    expect(tell).toHaveBeenLastCalledWith(
      'Link copied. The orchestra lives in the app, so the web studio plays its strings, flute, sax and brass in its place.',
    );
  });

  it('shares the song as a MIDI file', async () => {
    const { result } = await renderExport();
    await act(() => result.current.shareMidi());
    await settle();
    expect(sharedFile()).toMatchObject({ name: 'petarbyte-beat.mid', mimeType: 'audio/midi' });
    expect(header(sharedFile()?.bytes)).toBe('MThd');
  });

  it('renders the song and shares it as a WAV file, saying it is rendering meanwhile', async () => {
    const { result } = await renderExport();
    await act(() => result.current.shareWav());
    await settle();
    expect(result.current.isRendering).toBe(false);
    expect(sharedFile()).toMatchObject({ name: 'petarbyte-beat.wav', mimeType: 'audio/wav' });
    expect(header(sharedFile()?.bytes)).toBe('RIFF');
  });

  it('says why a file could not be shared or rendered', async () => {
    const { result, tell } = await renderExport();
    jest.mocked(shareFile).mockRejectedValueOnce(new SharingUnavailableError());
    await act(() => result.current.shareMidi());
    await settle();
    expect(tell).toHaveBeenLastCalledWith('This device has no way to share a file.');

    const render = jest.spyOn(rendering, 'renderSong').mockRejectedValueOnce(new Error('no audio'));
    await act(() => result.current.shareWav());
    await settle();
    expect(tell).toHaveBeenLastCalledWith('Could not render the WAV. Try again.');
    render.mockRestore();
  });

  it('renders one WAV for a quick double tap', async () => {
    const { result } = await renderExport();
    const render = jest.spyOn(rendering, 'renderSong');
    const { shareWav } = result.current;
    await act(async () => {
      shareWav();
      shareWav();
    });
    await settle();
    expect(render).toHaveBeenCalledTimes(1);
    render.mockRestore();
  });

  it('opens no share sheet for a WAV that finishes after the studio is gone', async () => {
    const { result, unmount } = await renderExport();
    jest.mocked(shareFile).mockClear();
    const { shareWav } = result.current;
    shareWav();
    await unmount();
    await settle();
    expect(shareFile).not.toHaveBeenCalled();
  });
});
