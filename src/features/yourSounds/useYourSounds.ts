import { useCallback, useEffect, useMemo, useState } from 'react';

import type { YourSound } from '@/domain/sounds/yourSound';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

export type YourSoundsList = {
  /** The sounds of your own on the phone, hits then instruments; undefined until read. */
  readonly sounds: readonly YourSound[] | undefined;
  /** Reads them again, as after one is brought in. */
  readonly refresh: () => void;
};

type YourSoundsStores = {
  readonly recordings?: RecordingStore;
  readonly instruments?: InstrumentStore;
};

/** The sounds of your own, read from where they are kept, each in the order of its name. */
export const useYourSounds = ({
  recordings = fileRecordingStore,
  instruments = fileInstrumentStore,
}: YourSoundsStores = {}): YourSoundsList => {
  const [sounds, setSounds] = useState<readonly YourSound[] | undefined>(undefined);
  const [reads, setReads] = useState(0);
  const refresh = useCallback(() => setReads((count) => count + 1), []);

  useEffect(() => {
    let isCurrent = true;
    void readYourSounds(recordings, instruments).then(
      (read) => {
        if (isCurrent) setSounds(read);
      },
      () => {
        if (isCurrent) setSounds([]);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [recordings, instruments, reads]);

  return useMemo(() => ({ sounds, refresh }), [sounds, refresh]);
};

const readYourSounds = async (
  recordings: RecordingStore,
  instruments: InstrumentStore,
): Promise<YourSound[]> => {
  const [hitNames, instrumentNames] = await Promise.all([recordings.names(), instruments.names()]);
  const kept = await Promise.all(
    [...instrumentNames].sort().map(async (name) => {
      const instrument = await instruments.read(name);
      return instrument === undefined
        ? []
        : [{ form: 'instrument', name, releaseSeconds: instrument.releaseSeconds } as const];
    }),
  );
  return [...[...hitNames].sort().map((name) => ({ form: 'hit', name }) as const), ...kept.flat()];
};
