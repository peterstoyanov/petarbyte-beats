import { useCallback, useMemo, useState } from 'react';

import { renderSong } from '@/audio/export/renderSong';
import { midiFile } from '@/domain/export/midiFile';
import { shareLink } from '@/domain/export/shareLink';
import { wavFile } from '@/domain/export/wavFile';
import type { Song } from '@/domain/song/types';
import { copyText } from '@/platform/clipboard';
import { shareFile, SharingUnavailableError, type FileToShare } from '@/platform/shareFile';

/** What the studio says, as the web studio does. */
const MESSAGES = {
  codeCopied: 'Code copied.',
  linkCopied: 'Link copied. The whole beat is inside the link.',
  copyFailed: 'Could not copy. Try again.',
  shareFailed: 'Could not share the file. Try again.',
  cannotShare: 'This device has no way to share a file.',
  renderFailed: 'Could not render the WAV. Try again.',
} as const;

const MIDI_FILE = {
  name: 'petarbyte-beat.mid',
  mimeType: 'audio/midi',
  uti: 'public.midi-audio',
  title: 'Share the beat as MIDI',
} as const;
const WAV_FILE = {
  name: 'petarbyte-beat.wav',
  mimeType: 'audio/wav',
  uti: 'com.microsoft.waveform-audio',
  title: 'Share the beat as WAV',
} as const;

type ExportSpec = {
  readonly song: Song;
  /** The pattern on screen, which a song with no arrangement exports. */
  readonly editedPatternIndex: number;
  /** The code as shown, the user's own if they typed it, which the code and the link carry. */
  readonly code: string;
  readonly tell: (message: string) => void;
};

export type Export = {
  readonly copyCode: () => void;
  readonly copyLink: () => void;
  readonly shareMidi: () => void;
  readonly shareWav: () => void;
  /** Whether a WAV is being rendered, which takes a moment. */
  readonly isRendering: boolean;
};

/**
 * Taking the beat out of the app, as the web studio's Share, Copy, MIDI and WAV do: the code or a
 * link to the web studio with the beat inside go to the clipboard, and the files to the system's
 * share sheet, to be saved to Files or sent.
 */
export const useExport = ({ song, editedPatternIndex, code, tell }: ExportSpec): Export => {
  const [isRendering, setIsRendering] = useState(false);

  const copy = useCallback(
    (text: string, done: string) => {
      copyText(text).then(
        () => tell(done),
        () => tell(MESSAGES.copyFailed),
      );
    },
    [tell],
  );
  const copyCode = useCallback(() => copy(code, MESSAGES.codeCopied), [copy, code]);
  const copyLink = useCallback(() => copy(shareLink(code), MESSAGES.linkCopied), [copy, code]);

  const share = useCallback(
    (file: FileToShare) =>
      shareFile(file).catch((error: unknown) => {
        tell(
          error instanceof SharingUnavailableError ? MESSAGES.cannotShare : MESSAGES.shareFailed,
        );
      }),
    [tell],
  );

  const shareMidi = useCallback(() => {
    void share({ ...MIDI_FILE, bytes: midiFile(song, editedPatternIndex) });
  }, [share, song, editedPatternIndex]);

  const shareWav = useCallback(() => {
    setIsRendering(true);
    renderSong(song, editedPatternIndex)
      .then(
        (sound) => share({ ...WAV_FILE, bytes: wavFile(sound) }),
        () => tell(MESSAGES.renderFailed),
      )
      .finally(() => setIsRendering(false));
  }, [share, tell, song, editedPatternIndex]);

  return useMemo(
    () => ({ copyCode, copyLink, shareMidi, shareWav, isRendering }),
    [copyCode, copyLink, shareMidi, shareWav, isRendering],
  );
};
