import type { AudioNode, BaseAudioContext } from 'react-native-audio-api';

import { playClick } from '@/audio/metronome';
import type { MixingDesk } from '@/audio/mixingDesk';
import type { RecordingBank } from '@/audio/recordings/recordingBank';
import type { SampleBank } from '@/audio/samples/sampleBank';
import { playDrumHit } from '@/audio/sounds/drums/drumKit';
import type { HiHatChoke } from '@/audio/sounds/hiHatChoke';
import { playNoteStart } from '@/audio/sounds/instruments/instrumentRack';
import type { PlaybackEvent } from '@/domain/playback/scheduleSteps';

/** Where the sounds of a song go. */
export type Instruments = {
  readonly context: BaseAudioContext;
  readonly desk: MixingDesk;
  /** The instruments and drums played from recordings. */
  readonly samples: SampleBank;
  /** The sounds of your own, which play in place of their drums and instruments. */
  readonly recordings: RecordingBank;
  readonly hiHatChoke: HiHatChoke;
};

type PlayEventSpec = {
  readonly instruments: Instruments;
  readonly event: PlaybackEvent;
  readonly time: number;
  /** The wobble bass locks to the tempo. */
  readonly bpm: number;
};

/** Sends one event to what makes its sound: a drum, an instrument, the desk or the metronome. */
export const playEvent = ({ instruments, event, time, bpm }: PlayEventSpec): void => {
  const { context, desk, samples, recordings, hiHatChoke } = instruments;
  switch (event.kind) {
    case 'hit':
      if (recordings.canPlay(event.channel)) {
        recordings.play({
          channel: event.channel,
          output: desk.inputFor(event.channel.id),
          time,
          velocity: event.velocity,
        });
        return;
      }
      if (samples.drums.canPlay(event.channel)) {
        samples.drums.play({
          channel: event.channel,
          output: desk.inputFor(event.channel.id),
          time,
          velocity: event.velocity,
        });
        return;
      }
      playDrumHit({
        context,
        hit: event,
        time,
        output: desk.inputFor(event.channel.id),
        hiHatChoke,
      });
      return;
    case 'note':
      playNoteTo({ instruments, note: event, time, bpm, output: desk.inputFor(event.channel.id) });
      return;
    case 'duck':
      desk.duck(event, time);
      return;
    case 'click':
      playClick(context, { time, isBarStart: event.isBarStart, output: context.destination });
      return;
    default:
      assertNever(event);
  }
};

/** A note to play, as a song schedules it. */
export type NoteEvent = Extract<PlaybackEvent, { kind: 'note' }>;

type PlayNoteToSpec = {
  readonly instruments: Instruments;
  readonly note: NoteEvent;
  readonly time: number;
  readonly bpm: number;
  /** Where the note goes: its channel on the desk, or a gate on the way to it. */
  readonly output: AudioNode;
};

/** Plays a note on its channel's instrument, from a sound of your own when the channel has one. */
export const playNoteTo = ({ instruments, note, time, bpm, output }: PlayNoteToSpec): void => {
  const { context, recordings, samples } = instruments;
  if (recordings.canPlayNote(note.channel)) {
    recordings.playNote({
      channel: note.channel,
      output,
      midi: note.midi,
      time,
      seconds: note.seconds,
      velocity: note.velocity,
    });
    return;
  }
  playNoteStart({ context, note, time, output, bpm, samples });
};

const assertNever = (value: never): never => {
  throw new Error(`Unexpected playback event: ${JSON.stringify(value)}`);
};
