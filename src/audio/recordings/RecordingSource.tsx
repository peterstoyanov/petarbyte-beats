import { createContext, use } from 'react';

import { NO_RECORDINGS, type RecordingSource } from './recordingBank';

/** No sounds of your own, for an app that has not said where they are. */
const RecordingSourceContext = createContext<RecordingSource>(NO_RECORDINGS);

/** Tells the player and the WAV export where the sounds of your own are kept. */
export const RecordingSourceProvider = RecordingSourceContext;

/** Where the sounds of your own are kept; nowhere unless the app says where. */
export const useRecordingSource = (): RecordingSource => use(RecordingSourceContext);
