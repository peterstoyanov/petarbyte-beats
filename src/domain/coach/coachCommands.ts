import type { MidiNote } from '@/domain/music/notes';
import type { SoundId } from '@/domain/sounds/catalog';

/** The studio's views, which its tabs switch between and the coach can open. */
export type StudioPlace = 'rack' | 'roll' | 'song' | 'mixer' | 'code';

/** Something the coach does in the studio, when asked in words or with one of its buttons. */
export type CoachCommand =
  | { readonly kind: 'play' }
  | { readonly kind: 'stop' }
  | { readonly kind: 'stepForward' }
  | { readonly kind: 'setTempo'; readonly bpm: number }
  | { readonly kind: 'setSwing'; readonly swing: number }
  | { readonly kind: 'addChannel'; readonly sound: SoundId }
  | { readonly kind: 'openSong'; readonly presetId: string }
  | { readonly kind: 'show'; readonly place: StudioPlace }
  /** Plays notes on the piano one after another; the notes of a chord together. */
  | {
      readonly kind: 'hear';
      readonly chords: readonly (readonly MidiNote[])[];
      readonly gapSeconds: number;
    }
  | { readonly kind: 'openLink'; readonly url: string }
  /** Starts one of the lessons, numbered from 0. */
  | { readonly kind: 'startLesson'; readonly lesson: number };

/** A button under the coach's answer. */
export type CoachAction = {
  readonly label: string;
  readonly command: CoachCommand;
  /** The one to press first, drawn stronger. */
  readonly isPrimary?: boolean;
};

export const action = (label: string, command: CoachCommand, isPrimary = false): CoachAction => ({
  label,
  command,
  isPrimary,
});

/** Notes heard one after another, each on its own. */
export const hearEach = (notes: readonly MidiNote[], gapSeconds: number): CoachCommand => ({
  kind: 'hear',
  chords: notes.map((midi) => [midi]),
  gapSeconds,
});

/**
 * Whether the coach steps aside for a command, so its result can be seen: a view, a new channel,
 * another song, step by step, a page or a lesson. Sound and tempo can be heard with the coach still open.
 */
export const leavesCoach = (command: CoachCommand): boolean => LEAVING_KINDS.has(command.kind);

const LEAVING_KINDS: ReadonlySet<CoachCommand['kind']> = new Set([
  'show',
  'addChannel',
  'openSong',
  'stepForward',
  'openLink',
  'startLesson',
]);
