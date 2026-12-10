import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
  // A second tap lands before the disabled button redraws, so the guard cannot wait for state.
  const isRenderingRef = useRef(false);
  // A WAV that finishes after the studio has gone opens no share sheet over another screen.
  const isOnScreenRef = useRef(true);
  useEffect(() => {
    isOnScreenRef.current = true;
    return () => {
      isOnScreenRef.current = false;
    };
  }, []);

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
    async (file: FileToShare) => {
      if (!isOnScreenRef.current) {
        return;
      }
      try {
        await shareFile(file);
      } catch (error) {
        tell(error instanceof SharingUnavailableError ? error.message : MESSAGES.shareFailed);
      }
    },
    [tell],
  );

  const shareMidi = useCallback(() => {
    try {
      void share({ ...MIDI_FILE, bytes: midiFile(song, editedPatternIndex) });
    } catch {
      tell(MESSAGES.shareFailed);
    }
  }, [share, tell, song, editedPatternIndex]);

  const shareWav = useCallback(() => {
    if (isRenderingRef.current) {
      return;
    }
    isRenderingRef.current = true;
    setIsRendering(true);
    void renderWav(song, editedPatternIndex)
      .then(share, () => tell(MESSAGES.renderFailed))
      .finally(() => {
        isRenderingRef.current = false;
        setIsRendering(false);
      });
  }, [share, tell, song, editedPatternIndex]);

  return useMemo(
    () => ({ copyCode, copyLink, shareMidi, shareWav, isRendering }),
    [copyCode, copyLink, shareMidi, shareWav, isRendering],
  );
};

/** The song rendered and written as a WAV; either step failing rejects, as the WAV could not be made. */
const renderWav = async (song: Song, editedPatternIndex: number): Promise<FileToShare> => {
  const sound = await renderSong(song, editedPatternIndex);
  return { ...WAV_FILE, bytes: wavFile(sound) };
};
