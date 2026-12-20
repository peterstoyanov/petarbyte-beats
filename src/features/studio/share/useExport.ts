import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { renderSong } from '@/audio/export/renderSong';
import { useRecordingSource } from '@/audio/recordings/RecordingSource';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { midiFile } from '@/domain/export/midiFile';
import { shareLink } from '@/domain/export/shareLink';
import { wavFile } from '@/domain/export/wavFile';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import { toCSharp } from '@/domain/languages/translateCode';
import { forTheWebStudio, hasAppOnlySounds, hasRecordings } from '@/domain/song/channels';
import type { Song } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { copyText } from '@/platform/clipboard';
import { shareFile, SharingUnavailableError, type FileToShare } from '@/platform/shareFile';

import { SHARE_MESSAGES } from './shareMessages';

const MIDI_FILE = {
  name: 'petarbyte-beat.mid',
  mimeType: 'audio/midi',
  uti: 'public.midi-audio',
} as const;
const WAV_FILE = {
  name: 'petarbyte-beat.wav',
  mimeType: 'audio/wav',
  uti: 'com.microsoft.waveform-audio',
} as const;

type ExportSpec = {
  readonly song: Song;
  /** The pattern on screen, which a song with no arrangement exports. */
  readonly editedPatternIndex: number;
  /** The code as shown, the user's own if they typed it, which the code and the link carry. */
  readonly code: string;
  /** The language the code is in; the link to the web studio carries it as C#. */
  readonly language: CodeLanguage;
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
export const useExport = ({
  song,
  editedPatternIndex,
  code,
  language,
  tell,
}: ExportSpec): Export => {
  const recordingSource = useRecordingSource();
  // What the studio says, as the web studio does.
  const words = useMessages(SHARE_MESSAGES);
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
        () => tell(words.copyFailed),
      );
    },
    [tell, words],
  );
  const copyCode = useCallback(() => copy(code, words.codeCopied), [copy, code, words]);
  // The web studio cannot play the sounds recorded here, so the link carries their drums.
  const copyLink = useCallback(() => {
    if (hasRecordings(song)) {
      copy(shareLink(writeSongCode(forTheWebStudio(song))), words.linkCopiedWithDrums);
    } else if (hasAppOnlySounds(song)) {
      copy(shareLink(writeSongCode(forTheWebStudio(song))), words.linkCopiedWithOrchestra);
    } else {
      copy(shareLink(toCSharp(code, language)), words.linkCopied);
    }
  }, [copy, code, language, song, words]);

  const share = useCallback(
    async (file: FileToShare) => {
      if (!isOnScreenRef.current) {
        return;
      }
      try {
        await shareFile(file);
      } catch (error) {
        tell(error instanceof SharingUnavailableError ? words.noSharing : words.shareFailed);
      }
    },
    [tell, words],
  );

  const shareMidi = useCallback(() => {
    try {
      void share({
        ...MIDI_FILE,
        title: words.midiTitle,
        bytes: midiFile(song, editedPatternIndex),
      });
    } catch {
      tell(words.shareFailed);
    }
  }, [share, tell, song, editedPatternIndex, words]);

  const shareWav = useCallback(() => {
    if (isRenderingRef.current) {
      return;
    }
    isRenderingRef.current = true;
    setIsRendering(true);
    void renderWav(song, { editedPatternIndex, recordingSource })
      .then(
        (file) => share({ ...file, title: words.wavTitle }),
        () => tell(words.renderFailed),
      )
      .finally(() => {
        isRenderingRef.current = false;
        setIsRendering(false);
      });
  }, [share, tell, song, editedPatternIndex, recordingSource, words]);

  return useMemo(
    () => ({ copyCode, copyLink, shareMidi, shareWav, isRendering }),
    [copyCode, copyLink, shareMidi, shareWav, isRendering],
  );
};

/** The song rendered and written as a WAV; either step failing rejects, as the WAV could not be made. */
const renderWav = async (
  song: Song,
  render: Parameters<typeof renderSong>[1],
): Promise<Omit<FileToShare, 'title'>> => {
  const sound = await renderSong(song, render);
  return { ...WAV_FILE, bytes: wavFile(sound) };
};
