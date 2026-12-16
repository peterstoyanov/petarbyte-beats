import { seededRandom } from '@/domain/beatmaker/seededRandom';
import type { Take } from '@/domain/recording/shapeTake';

export const SAMPLE_RATE = 44_100;

type SoundSpec = {
  /** How long the sound lasts, before the silence after it. */
  readonly seconds: number;
  /** How fast it dies away: the seconds it takes to fall to about a third. */
  readonly decaySeconds: number;
  readonly silenceSeconds?: number;
};

/** A sound that dies away, followed by silence, made of what `source` gives at each sample. */
const sound = (
  source: (index: number) => number,
  { seconds, decaySeconds, silenceSeconds = 0.2 }: SoundSpec,
): Take => {
  const length = Math.round(seconds * SAMPLE_RATE);
  const samples = new Float32Array(length + Math.round(silenceSeconds * SAMPLE_RATE));
  for (let index = 0; index < length; index++) {
    samples[index] = 0.8 * source(index) * Math.exp(-index / (decaySeconds * SAMPLE_RATE));
  }
  return { samples, sampleRate: SAMPLE_RATE };
};

const tone = (hz: number) => (index: number) => Math.sin((2 * Math.PI * hz * index) / SAMPLE_RATE);

/** A knock on a table: a low tone that dies away. */
export const thump = (): Take => sound(tone(80), { seconds: 0.4, decaySeconds: 0.1 });

/** A clap: a middle tone, short. */
export const crack = (): Take => sound(tone(1500), { seconds: 0.25, decaySeconds: 0.06 });

/** A spoon on a glass, or a "ts": noise, over very soon. */
export const tick = (): Take => {
  const random = seededRandom(5);
  return sound(() => random() * 2 - 1, { seconds: 0.06, decaySeconds: 0.015 });
};

/** A take of nothing but silence. */
export const silence = (): Take => ({
  samples: new Float32Array(SAMPLE_RATE / 2),
  sampleRate: SAMPLE_RATE,
});

/** A tune whistled: each note a pure tone of the given pitch, with a breath between. */
export const whistle = (
  notes: readonly { readonly hz: number; readonly seconds: number }[],
  breathSeconds = 0.05,
): Take => {
  const pieces = notes.flatMap(({ hz, seconds }) => [
    Float32Array.from(
      { length: Math.round(seconds * SAMPLE_RATE) },
      (_, index) => 0.5 * tone(hz)(index),
    ),
    new Float32Array(Math.round(breathSeconds * SAMPLE_RATE)),
  ]);
  const samples = new Float32Array(pieces.reduce((length, piece) => length + piece.length, 0));
  let offset = 0;
  for (const piece of pieces) {
    samples.set(piece, offset);
    offset += piece.length;
  }
  return { samples, sampleRate: SAMPLE_RATE };
};
