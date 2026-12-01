import { openURL } from 'expo-linking';
import { useCallback } from 'react';

import type { CoachCommand } from '@/domain/coach/coachCommands';
import type { MidiNote } from '@/domain/music/notes';
import type { StepMove } from '@/domain/playback/stepping';
import type { SoundId } from '@/domain/sounds/catalog';

import type { StudioView } from '../StudioTabs';

/** What the coach can reach in the studio to carry out its commands. */
export type CoachReach = {
  readonly play: () => void;
  readonly stop: () => void;
  readonly stepBy: (move: StepMove) => void;
  readonly setTempo: (bpm: number) => void;
  readonly setSwing: (swing: number) => void;
  readonly addChannel: (sound: SoundId) => void;
  readonly openSong: (presetId: string) => void;
  readonly showView: (view: StudioView) => void;
  readonly hearChords: (chords: readonly (readonly MidiNote[])[], gapSeconds: number) => void;
  readonly startLesson: (lesson: number) => void;
};

/** Carries out the coach's commands with the studio's own actions. */
export const useCoachCommands = (reach: CoachReach): ((command: CoachCommand) => void) => {
  const {
    play,
    stop,
    stepBy,
    setTempo,
    setSwing,
    addChannel,
    openSong,
    showView,
    hearChords,
    startLesson,
  } = reach;
  return useCallback(
    (command: CoachCommand) => {
      switch (command.kind) {
        case 'play':
          play();
          return;
        case 'stop':
          stop();
          return;
        case 'stepForward':
          stepBy(1);
          return;
        case 'setTempo':
          setTempo(command.bpm);
          return;
        case 'setSwing':
          setSwing(command.swing);
          return;
        case 'addChannel':
          addChannel(command.sound);
          return;
        case 'openSong':
          openSong(command.presetId);
          return;
        case 'show':
          showView(command.place);
          return;
        case 'hear':
          hearChords(command.chords, command.gapSeconds);
          return;
        case 'openLink':
          openURL(command.url).catch((error: unknown) => {
            if (__DEV__) console.warn('The coach could not open a link.', error);
          });
          return;
        case 'startLesson':
          startLesson(command.lesson);
          return;
      }
    },
    [
      play,
      stop,
      stepBy,
      setTempo,
      setSwing,
      addChannel,
      openSong,
      showView,
      hearChords,
      startLesson,
    ],
  );
};
