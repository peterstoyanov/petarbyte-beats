import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import type { AuditionNote } from '@/audio/player/songPlayer';
import { decodeFile } from '@/audio/recordings/decodeFile';
import type { MidiNote } from '@/domain/music/notes';
import type { Take } from '@/domain/recording/shapeTake';
import type { SoundFont, SoundFontPreset } from '@/domain/sounds/soundFont/readSoundFont';
import { oneRecordingInstrument, type YourInstrument } from '@/domain/sounds/yourInstrument';
import type { YourSound } from '@/domain/sounds/yourSound';
import { yourSoundName } from '@/domain/sounds/yourSoundName';
import { pickFile, type PickedFile } from '@/platform/pickFile';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

import {
  BringInError,
  keepHit,
  keepNote,
  keepPreset,
  noteInstrument,
  presetInstrument,
  presetRecordingsFor,
  readPicked,
  UNPITCHED_ROOT,
  type SoundBroughtIn,
} from './bringIn';

/** Where bringing a sound in is: from picking the file to keeping what it holds. */
export type BringInStep =
  | { readonly step: 'closed' }
  | { readonly step: 'reading'; readonly fileName: string }
  | {
      readonly step: 'sound';
      readonly fileName: string;
      readonly brought: SoundBroughtIn;
      readonly form: YourSound['form'];
      /** The key the sound plays at its own pitch, when kept as an instrument. */
      readonly rootKey: MidiNote;
    }
  | {
      readonly step: 'soundFont';
      readonly fileName: string;
      readonly font: SoundFont;
      readonly preset: SoundFontPreset | undefined;
    }
  | { readonly step: 'keeping'; readonly fileName: string }
  | { readonly step: 'failed'; readonly message: string };

export type BringIn = {
  readonly state: BringInStep;
  /** The name the sound will be kept by, as typed. */
  readonly label: string;
  readonly setLabel: (text: string) => void;
  /** Opens the system's file picker, and reads the file picked. */
  readonly start: () => void;
  readonly chooseForm: (form: YourSound['form']) => void;
  /** Moves the key the sound plays at its own pitch, a semitone at a time. */
  readonly moveRoot: (semitones: number) => void;
  readonly choosePreset: (preset: SoundFontPreset) => void;
  /** Plays the sound as it would be kept, or a preset of the SoundFont. */
  readonly hear: (preset?: SoundFontPreset) => void;
  /** Keeps the sound and gives it, or undefined when it could not be kept, which state says. */
  readonly keep: () => Promise<YourSound | undefined>;
  readonly close: () => void;
};

type BringInSpec = {
  /** The form a channel needs: a drum plays only hits, an instrument only instruments. */
  readonly form?: YourSound['form'] | undefined;
  readonly pick?: () => Promise<PickedFile | undefined>;
  readonly decode?: (uri: string) => Promise<Take>;
  readonly recordings?: RecordingStore;
  readonly instruments?: InstrumentStore;
};

const CLOSED: BringInStep = { step: 'closed' };
const HEARD_VELOCITY = 0.8;
/** A climb up a major chord and the octave, as the sound browser plays an instrument. */
const CLIMB = [0, 4, 7, 12] as const;
const CLIMB_GAP_SECONDS = 0.14;
const LOWEST_KEY = 0;
const HIGHEST_KEY = 127;
const MIDDLE_C = 60;
const HIT_RELEASE_SECONDS = 0.05;
const HIT_FILE = '0.wav';

/**
 * Bringing a sound of your own in from a file: a recording, kept as a hit or as an instrument
 * that plays it on every key, or one instrument of a SoundFont. The file is read, heard and
 * named before it is kept, and the copy of it is let go once the panel closes.
 */
export const useBringIn = ({
  form: requiredForm,
  pick = pickFile,
  decode = decodeFile,
  recordings = fileRecordingStore,
  instruments = fileInstrumentStore,
}: BringInSpec = {}): BringIn => {
  const { getPlayer } = usePlayer();
  const [state, setState] = useState<BringInStep>(CLOSED);
  const [label, setLabelText] = useState('');
  const isLabelTyped = useRef(false);
  const file = useRef<PickedFile | undefined>(undefined);

  const letGoOfFile = useCallback(() => {
    file.current?.discard();
    file.current = undefined;
  }, []);
  useEffect(() => letGoOfFile, [letGoOfFile]);

  const close = useCallback(() => {
    letGoOfFile();
    setState(CLOSED);
  }, [letGoOfFile]);

  const setLabel = useCallback((text: string) => {
    isLabelTyped.current = true;
    setLabelText(text);
  }, []);

  const start = useCallback(() => {
    void (async () => {
      try {
        const picked = await pick();
        if (picked === undefined) return;
        letGoOfFile();
        file.current = picked;
        isLabelTyped.current = false;
        setLabelText(withoutExtension(picked.name));
        setState({ step: 'reading', fileName: picked.name });
        const brought = await readPicked(picked, decode);
        setState(
          brought.kind === 'soundFont'
            ? { step: 'soundFont', fileName: picked.name, font: brought.font, preset: undefined }
            : {
                step: 'sound',
                fileName: picked.name,
                brought,
                form: requiredForm ?? brought.suggested,
                rootKey: brought.root?.key ?? UNPITCHED_ROOT,
              },
        );
      } catch (error) {
        letGoOfFile();
        setState(failure(error));
      }
    })();
  }, [pick, decode, requiredForm, letGoOfFile]);

  const chooseForm = useCallback(
    (form: YourSound['form']) =>
      setState((current) => (current.step === 'sound' ? { ...current, form } : current)),
    [],
  );

  const moveRoot = useCallback(
    (semitones: number) =>
      setState((current) =>
        current.step === 'sound'
          ? {
              ...current,
              rootKey: Math.min(HIGHEST_KEY, Math.max(LOWEST_KEY, current.rootKey + semitones)),
            }
          : current,
      ),
    [],
  );

  const choosePreset = useCallback((preset: SoundFontPreset) => {
    setState((current) => (current.step === 'soundFont' ? { ...current, preset } : current));
    if (!isLabelTyped.current) setLabelText(preset.name);
  }, []);

  const hear = useCallback(
    (preset?: SoundFontPreset) => {
      const source = file.current;
      if (source === undefined) return;
      if (state.step === 'sound') {
        const audition = soundAudition(state.brought, state.form, state.rootKey);
        void getPlayer().auditionInstrument(audition);
        return;
      }
      const heard = preset ?? (state.step === 'soundFont' ? state.preset : undefined);
      if (state.step !== 'soundFont' || heard === undefined) return;
      choosePreset(heard);
      void (async () => {
        try {
          const made = presetInstrument(state.font, heard);
          const notes = climbFrom(comfortableRoot(made.instrument));
          const recordingsHeard = await presetRecordingsFor(
            source,
            state.font,
            made,
            notes.map((note) => note.midi),
            HEARD_VELOCITY,
          );
          await getPlayer().auditionInstrument({
            instrument: made.instrument,
            recordings: recordingsHeard,
            notes,
          });
        } catch (error) {
          setState(failure(error));
        }
      })();
    },
    [state, getPlayer, choosePreset],
  );

  const keep = useCallback(async (): Promise<YourSound | undefined> => {
    const source = file.current;
    if (source === undefined) return undefined;
    if (state.step !== 'sound' && !(state.step === 'soundFont' && state.preset !== undefined)) {
      return undefined;
    }
    const kept = state;
    setState({ step: 'keeping', fileName: kept.fileName });
    try {
      const [hitNames, instrumentNames] = await Promise.all([
        recordings.names(),
        instruments.names(),
      ]);
      const name = yourSoundName(label, new Set([...hitNames, ...instrumentNames]));
      const sound =
        kept.step === 'sound'
          ? kept.form === 'hit'
            ? await keepHit(recordings, name, kept.brought)
            : await keepNote(instruments, name, kept.brought, kept.rootKey)
          : kept.preset === undefined
            ? undefined
            : await keepPreset(instruments, name, source, kept.font, kept.preset);
      if (sound === undefined) return undefined;
      // A sound once kept by this name and since forgotten may still be decoded.
      getPlayer().forgetRecording(name);
      close();
      return sound;
    } catch (error) {
      setState(failure(error));
      return undefined;
    }
  }, [state, label, recordings, instruments, getPlayer, close]);

  return useMemo(
    () => ({
      state,
      label,
      setLabel,
      start,
      chooseForm,
      moveRoot,
      choosePreset,
      hear,
      keep,
      close,
    }),
    [state, label, setLabel, start, chooseForm, moveRoot, choosePreset, hear, keep, close],
  );
};

const failure = (error: unknown): BringInStep => ({
  step: 'failed',
  message:
    error instanceof BringInError
      ? error.message
      : 'The file could not be read. Try another, or the same file saved again.',
});

const withoutExtension = (name: string): string => name.replace(/\.[a-z0-9]{1,5}$/i, '');

/** The sound as it would be kept: a hit played once, or an instrument climbing from its root. */
const soundAudition = (
  brought: SoundBroughtIn,
  form: YourSound['form'],
  rootKey: MidiNote,
): {
  readonly instrument: YourInstrument;
  readonly recordings: ReadonlyMap<string, Take>;
  readonly notes: readonly AuditionNote[];
} => {
  if (form === 'hit') {
    return {
      instrument: oneRecordingInstrument({
        file: HIT_FILE,
        rootKey: MIDDLE_C,
        releaseSeconds: HIT_RELEASE_SECONDS,
      }),
      recordings: new Map([[HIT_FILE, brought.hit]]),
      notes: [
        {
          midi: MIDDLE_C,
          delaySeconds: 0,
          seconds: brought.hit.samples.length / brought.hit.sampleRate,
        },
      ],
    };
  }
  const instrument = noteInstrument(brought, rootKey);
  const file = instrument.zones[0]?.file ?? HIT_FILE;
  return {
    instrument,
    recordings: new Map([[file, brought.note]]),
    notes: climbFrom(rootKey),
  };
};

/** Where a climb sounds best on the instrument: middle C, or within the keys it was recorded on. */
const comfortableRoot = (instrument: YourInstrument): MidiNote => {
  const lowest = Math.min(...instrument.zones.map((zone) => zone.lowKey));
  const highest = Math.max(...instrument.zones.map((zone) => zone.highKey));
  const top = CLIMB[CLIMB.length - 1] ?? 0;
  return Math.max(lowest, Math.min(MIDDLE_C, highest - top));
};

const climbFrom = (root: MidiNote): AuditionNote[] =>
  CLIMB.map((above, index) => ({
    midi: Math.min(HIGHEST_KEY, root + above),
    delaySeconds: index * CLIMB_GAP_SECONDS,
  }));
