import { GUIDED_TAKES, takeRoleOf } from '@/domain/recording/guidedTakes';
import type { RecordingName } from '@/domain/song/ids';

import type { DrumId, InstrumentId } from './catalog';

/**
 * A sound of your own, kept on the phone: a hit a drum plays, recorded at the microphone or
 * brought in from a file, or an instrument brought in that plays notes.
 */
export type YourSound =
  | { readonly form: 'hit'; readonly name: RecordingName }
  | {
      readonly form: 'instrument';
      readonly name: RecordingName;
      /** How long its notes ring after the key is let go, which its channel starts with. */
      readonly releaseSeconds: number;
    };

/** What a hit brought in from a file stands in for where it cannot go: a neutral, short sound. */
const HIT_STAND_IN: DrumId = 'clap';
/** What an instrument of your own stands in for where it cannot go. */
const INSTRUMENT_STAND_IN: InstrumentId = 'piano';

/**
 * The app's own sound a channel playing a sound of your own keeps, for the web studio, MIDI and a
 * phone without the sound: a take's own stand-in, the clap for other hits, the piano for
 * instruments.
 */
export const standInFor = (sound: YourSound): DrumId | InstrumentId => {
  if (sound.form === 'instrument') return INSTRUMENT_STAND_IN;
  const role = takeRoleOf(sound.name);
  return role === undefined ? HIT_STAND_IN : GUIDED_TAKES[role].standIn;
};
