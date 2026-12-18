import type { BaseAudioContext } from 'react-native-audio-api';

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
      if (recordings.canPlayNote(event.channel)) {
        recordings.playNote({
          channel: event.channel,
          output: desk.inputFor(event.channel.id),
          midi: event.midi,
          time,
          seconds: event.seconds,
          velocity: event.velocity,
        });
        return;
      }
      playNoteStart({
        context,
        note: event,
        time,
        output: desk.inputFor(event.channel.id),
        bpm,
        samples,
      });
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

const assertNever = (value: never): never => {
  throw new Error(`Unexpected playback event: ${JSON.stringify(value)}`);
};
