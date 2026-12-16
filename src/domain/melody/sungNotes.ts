import type { PitchTrack } from './pitchTrack';

/** A note as it was hummed or whistled: when, for how long, and how high, between keys too. */
export type SungNote = {
  readonly startSeconds: number;
  readonly seconds: number;
  /** As a MIDI note number, but not rounded: 60.4 is a little sharp of middle C. */
  readonly pitch: number;
};

/** A note goes on while its pitch stays this close to where it began, in semitones. */
const SAME_NOTE_SEMITONES = 0.8;
/** A note goes on over a gap of this many frames without pitch, as a breath between. */
const BRIDGED_FRAMES = 1;
/** A note shorter than this is a slide or a slip, not a note. */
const SHORTEST_SECONDS = 0.07;

/** A pitch in hertz as a MIDI note number, not rounded: 440 Hz is 69, the A above middle C. */
export const midiPitchOf = (hz: number): number => 69 + 12 * Math.log2(hz / 440);

/**
 * The notes in a pitch track: runs of frames that stay near one pitch, each as long as it runs and
 * as high as the middle of its frames, which keeps a slide into a note from pulling it off.
 */
export const sungNotesOf = ({ pitches, frameSeconds }: PitchTrack): SungNote[] => {
  const notes: SungNote[] = [];
  let run: number[] = [];
  let runStart = 0;
  let silentFrames = 0;

  const endRun = () => {
    const seconds = run.length * frameSeconds;
    if (seconds >= SHORTEST_SECONDS) {
      notes.push({ startSeconds: runStart * frameSeconds, seconds, pitch: medianOf(run) });
    }
    run = [];
  };

  for (const [frame, hz] of pitches.entries()) {
    if (hz === undefined) {
      silentFrames++;
      if (silentFrames > BRIDGED_FRAMES && run.length > 0) endRun();
      continue;
    }
    const pitch = midiPitchOf(hz);
    const isNewNote = run.length === 0 || Math.abs(pitch - medianOf(run)) > SAME_NOTE_SEMITONES;
    if (isNewNote) {
      if (run.length > 0) endRun();
      runStart = frame;
    } else {
      // A gap bridged belongs to the note it was in the middle of.
      for (let gap = 0; gap < silentFrames; gap++) run.push(pitch);
    }
    silentFrames = 0;
    run.push(pitch);
  }
  if (run.length > 0) endRun();
  return notes;
};

const medianOf = (values: readonly number[]): number => {
  const sorted = [...values].sort((one, other) => one - other);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  return sorted.length % 2 === 1 ? upper : ((sorted[middle - 1] ?? upper) + upper) / 2;
};
