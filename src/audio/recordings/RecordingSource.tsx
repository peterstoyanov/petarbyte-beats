import { createContext, use } from 'react';

import type { RecordingSource } from './recordingBank';

/** No recordings, so every drum plays its own sound: for an app that has not said where they are. */
const NO_RECORDINGS: RecordingSource = () => '';

const RecordingSourceContext = createContext<RecordingSource>(NO_RECORDINGS);

/** Tells the player and the WAV export where the sounds recorded on the phone are kept. */
export const RecordingSourceProvider = RecordingSourceContext;

/** Where the sounds recorded on the phone are kept; nowhere unless the app says where. */
export const useRecordingSource = (): RecordingSource => use(RecordingSourceContext);
