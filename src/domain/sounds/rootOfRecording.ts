import { trackPitch } from '@/domain/melody/pitchTrack';
import { midiPitchOf } from '@/domain/melody/sungNotes';
import type { MidiNote } from '@/domain/music/notes';
import type { Take } from '@/domain/recording/shapeTake';

/** The key a recording of one note plays at its own pitch, and how far off that key it is. */
export type RecordingRoot = {
  readonly key: MidiNote;
  readonly cents: number;
};

/** Only the start of a note is listened to: it is where the pitch is clearest. */
const LISTENED_SECONDS = 1.5;
/** A note holds its pitch in at least this share of what was listened to; a hit does not. */
const PITCHED_SHARE = 0.4;
const FEWEST_PITCHED_FRAMES = 4;

/**
 * The key a recording of one note was played at, from the middle of the pitches heard at its start,
 * so a slide into the note or a wobble does not move it. Undefined for a sound with no clear
 * pitch, as a knock or a cymbal.
 */
export const rootOfRecording = (take: Take): RecordingRoot | undefined => {
  const listened = {
    samples: take.samples.subarray(0, Math.round(LISTENED_SECONDS * take.sampleRate)),
    sampleRate: take.sampleRate,
  };
  const { pitches } = trackPitch(listened);
  const heard = pitches.filter((pitch): pitch is number => pitch !== undefined);
  if (heard.length < FEWEST_PITCHED_FRAMES || heard.length < pitches.length * PITCHED_SHARE) {
    return undefined;
  }
  const sorted = [...heard].sort((a, b) => a - b);
  const middle = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const exact = midiPitchOf(middle);
  const key = Math.round(exact);
  return { key, cents: Math.round((exact - key) * 100) };
};
