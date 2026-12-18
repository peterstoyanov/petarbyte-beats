import type { AudioBuffer, AudioNode, AudioParam, BaseAudioContext } from 'react-native-audio-api';

import type { MidiNote } from '@/domain/music/notes';
import { zonesFor, type KeyZone, type YourInstrument } from '@/domain/sounds/yourInstrument';

/** A key tapped very briefly still sounds this long. */
const SHORTEST_KEY_SECONDS = 0.08;
/** Shorter than this, an attack or a decay is taken as none, which a ramp would only blur. */
const INSTANT_SECONDS = 0.005;
/** Envelopes move by time constants: after three, a change is 95% done. */
const TIME_CONSTANTS_PER_CHANGE = 3;
/** A released note is stopped once its release has died away well below hearing. */
const RELEASES_UNTIL_SILENT = 2;
const SHORTEST_RELEASE_SECONDS = 0.02;

export type YourNoteSpec = {
  readonly output: AudioNode;
  readonly midi: MidiNote;
  readonly time: number;
  /** How long the key is held. */
  readonly seconds: number;
  readonly velocity: number;
  /** How long the note rings after the key is let go: the channel's release. */
  readonly release: number;
};

/**
 * An instrument of your own, its recordings decoded for the context it plays in. A note plays
 * every recording its key and loudness call for, each tuned to the key, looped while the key is
 * held when it has a loop, and shaped by its envelope and the channel's release.
 */
export class YourInstrumentPlayer {
  constructor(
    private readonly context: BaseAudioContext,
    private readonly instrument: YourInstrument,
    private readonly sounds: ReadonlyMap<string, AudioBuffer>,
  ) {}

  play({ output, midi, time, seconds, velocity, release }: YourNoteSpec): void {
    const keyUp = time + Math.max(SHORTEST_KEY_SECONDS, seconds);
    const releaseSeconds = Math.max(SHORTEST_RELEASE_SECONDS, release);
    const silent = keyUp + releaseSeconds * RELEASES_UNTIL_SILENT;
    for (const { zone, rate } of zonesFor(this.instrument, midi, velocity)) {
      const sound = this.sounds.get(zone.file);
      if (sound === undefined) continue;
      const source = this.context.createBufferSource();
      source.buffer = sound;
      source.playbackRate.value = rate;
      if (zone.loop !== undefined) {
        source.loop = true;
        source.loopStart = zone.loop.start;
        source.loopEnd = zone.loop.end;
      }
      const level = this.context.createGain();
      shapeEnvelope(level.gain, { zone, peak: velocity * zone.gain, time, keyUp, releaseSeconds });
      source.connect(level);
      this.connectPanned(level, zone.pan, output);
      source.start(time);
      const end = zone.loop === undefined ? time + sound.duration / rate : silent;
      source.stop(Math.min(end, silent));
    }
  }

  private connectPanned(node: AudioNode, pan: number, output: AudioNode): void {
    if (pan === 0) {
      node.connect(output);
      return;
    }
    const panner = this.context.createStereoPanner();
    panner.pan.value = pan;
    node.connect(panner);
    panner.connect(output);
  }
}

type EnvelopeSpec = {
  readonly zone: KeyZone;
  readonly peak: number;
  readonly time: number;
  readonly keyUp: number;
  readonly releaseSeconds: number;
};

/**
 * Rises over the attack, settles to the sustain over the decay while the key is held, and dies
 * away over the release once it is let go. A key let go before the attack ends releases from
 * where the rise got to.
 */
const shapeEnvelope = (
  gain: AudioParam,
  { zone, peak, time, keyUp, releaseSeconds }: EnvelopeSpec,
): void => {
  const attackEnd = Math.min(time + zone.attackSeconds, keyUp);
  if (zone.attackSeconds > INSTANT_SECONDS) {
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(peak * ((attackEnd - time) / zone.attackSeconds), attackEnd);
  } else {
    gain.setValueAtTime(peak, time);
  }
  if (zone.sustainLevel < 1 && zone.decaySeconds > INSTANT_SECONDS && attackEnd < keyUp) {
    gain.setTargetAtTime(
      peak * zone.sustainLevel,
      attackEnd,
      zone.decaySeconds / TIME_CONSTANTS_PER_CHANGE,
    );
  }
  gain.setTargetAtTime(0, keyUp, releaseSeconds / TIME_CONSTANTS_PER_CHANGE);
};
