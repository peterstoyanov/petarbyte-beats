import { useCallback, useEffect, useRef, useState } from 'react';

import { renderSong } from '@/audio/export/renderSong';
import { useRecordingSource } from '@/audio/recordings/RecordingSource';
import { REEL_CHANNELS, type BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { videoScene, videoSong } from '@/domain/export/videoScene';
import { wavFile } from '@/domain/export/wavFile';
import type { Song } from '@/domain/song/types';
import { reportProblem } from '@/platform/reportProblem';
import {
  cacheUri,
  shareSavedFile,
  SharingUnavailableError,
  writeToCache,
} from '@/platform/shareFile';
import { encodeVideo, VideoUnavailableError } from '@/platform/videoEncoder';

import { beatDetails, beatName } from './beatName';

const SOUND_FILE = 'petarbyte-beat-video.wav';
const VIDEO_FILE = 'petarbyte-beat.mp4';
const VIDEO_SHARING = {
  mimeType: 'video/mp4',
  uti: 'public.mpeg-4',
  title: 'Share the beat as a video',
} as const;
const CAPTION = 'Made of my own sounds · PetarByte Beats';

const PROBLEMS = {
  unavailable: 'This build of the app cannot make videos.',
  noSharing: 'This device has no way to share a file.',
  failed: 'The video could not be made. Try again.',
} as const;

type VideoExportSpec = {
  /** The beat to make a video of, or undefined before there is one. */
  readonly song: Song | undefined;
  /** What the beat is made from, which names it and picks its colors. */
  readonly recipe: BeatRecipe | undefined;
  /** The pattern the video loops: the hook. */
  readonly hookIndex: number | undefined;
};

export type VideoExport = {
  /** Whether a video is being made, which takes a while. */
  readonly isMaking: boolean;
  /** What went wrong with the last video, to say on screen. */
  readonly problem: string | undefined;
  readonly make: () => void;
};

/**
 * Makes an upright video of the beat's hook for reels and short videos: its sound rendered, as the
 * WAV export renders it, under its steps lit as they play, and hands it to the share sheet. It is
 * made and kept in the app's cache, and leaves the phone only if the person shares it.
 */
export const useVideoExport = ({ song, recipe, hookIndex = 0 }: VideoExportSpec): VideoExport => {
  const recordingSource = useRecordingSource();
  const [isMaking, setIsMaking] = useState(false);
  const [problem, setProblem] = useState<string>();
  const isMakingRef = useRef(false);
  const isOnScreen = useRef(true);

  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
    };
  }, []);

  const make = useCallback(() => {
    if (song === undefined || recipe === undefined || isMakingRef.current) return;
    isMakingRef.current = true;
    setIsMaking(true);
    setProblem(undefined);
    makeVideo({ song, recipe, hookIndex }, recordingSource)
      .then((uri) => {
        // A video that finishes after the screen has gone opens no share sheet over another.
        if (isOnScreen.current) return shareSavedFile({ ...VIDEO_SHARING, uri });
        return undefined;
      })
      .catch((error: unknown) => {
        reportProblem('The video could not be made.', error);
        if (isOnScreen.current) setProblem(problemOf(error));
      })
      .finally(() => {
        isMakingRef.current = false;
        if (isOnScreen.current) setIsMaking(false);
      });
  }, [hookIndex, recipe, recordingSource, song]);

  return { isMaking, problem, make };
};

type VideoBeat = {
  readonly song: Song;
  readonly recipe: BeatRecipe;
  readonly hookIndex: number;
};

/** Renders the hook's sound, encodes the video over it, and gives where the video is. */
const makeVideo = async (
  { song, recipe, hookIndex }: VideoBeat,
  recordingSource: ReturnType<typeof useRecordingSource>,
): Promise<string> => {
  const looped = videoSong(song, hookIndex);
  const sound = await renderSong(looped, { recordingSource });
  const audioUri = await writeToCache(SOUND_FILE, wavFile(sound));
  const outputUri = cacheUri(VIDEO_FILE);
  const name = beatName(recipe);
  const words = {
    title: name.title,
    subtitle: beatDetails(name, [`${song.bpm} BPM`, song.key]),
    caption: CAPTION,
  };
  const scene = videoScene(looped, recipe.style, words, REEL_CHANNELS);
  await encodeVideo(scene, audioUri, outputUri);
  return outputUri;
};

const problemOf = (error: unknown): string => {
  if (error instanceof VideoUnavailableError) return PROBLEMS.unavailable;
  if (error instanceof SharingUnavailableError) return PROBLEMS.noSharing;
  return PROBLEMS.failed;
};
