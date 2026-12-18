import type { SampleBank } from '@/audio/samples/sampleBank';
import type { NoteStart } from '@/domain/playback/stepEvents';
import type { InstrumentId } from '@/domain/sounds/catalog';

import { acid, bass808, reese, sub, synthbass, wobble } from './bass';
import type { InstrumentRecipe, NoteSpec } from './instrumentRecipe';
import { bell, clav, epiano, organ } from './keys';
import { kalimba, marimba, musicbox, steel, vibes } from './mallets';
import { eguitar, guitar, harp, upright } from './plucked';
import { chip, pad, pluck, sawlead, strings, supersaw } from './synths';
import { brass, choir, flute, sax } from './winds';

/** The grand piano plays recordings, not a recipe. */
export type SynthesizedInstrumentId = Exclude<InstrumentId, 'piano'>;

/** Every synthesized instrument of the catalog, by id. */
export const INSTRUMENT_RECIPES = {
  epiano,
  organ,
  bell,
  pluck,
  chip,
  supersaw,
  pad,
  strings,
  bass808,
  sub,
  synthbass,
  acid,
  reese,
  upright,
  wobble,
  marimba,
  vibes,
  musicbox,
  steel,
  clav,
  guitar,
  eguitar,
  harp,
  kalimba,
  flute,
  brass,
  sax,
  choir,
  sawlead,
  // Until its recordings are in, each orchestra instrument plays the nearest synthesized sound.
  violins: strings,
  violas: strings,
  cellos: strings,
  contrabass: strings,
  oboe: flute,
  clarinet: flute,
  bassoon: sax,
  horn: brass,
  trumpet: brass,
  trombone: brass,
  tuba: brass,
} as const satisfies Record<SynthesizedInstrumentId, InstrumentRecipe>;

type PlayNoteSpec = Pick<NoteSpec, 'context' | 'output' | 'time' | 'bpm'> & {
  readonly note: NoteStart;
  readonly samples: SampleBank;
};

/**
 * Plays a note on its channel's instrument, with the channel's release and resonance. An
 * instrument with recordings plays them once they are loaded, and its recipe until then. The
 * grand piano has no recipe: it stays silent until they are loaded, as in the web studio.
 */
export const playNoteStart = ({
  context,
  output,
  time,
  bpm,
  note,
  samples,
}: PlayNoteSpec): void => {
  const { channel, midi, velocity, seconds } = note;
  const sampler = samples.samplerOf(channel.sound);
  if (sampler?.isReady === true) {
    sampler.play({ output, midi, time, seconds, release: channel.releaseSeconds, velocity });
    return;
  }
  if (channel.sound === 'piano') return;
  INSTRUMENT_RECIPES[channel.sound]({
    context,
    output,
    midi,
    time,
    seconds,
    velocity,
    release: channel.releaseSeconds,
    resonance: channel.mixer.resonance,
    bpm,
  });
};
