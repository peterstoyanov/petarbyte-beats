/** A setting of a zone: an operator with an amount, or with a range of two bytes. */
export type TestGenerator =
  | readonly [operator: number, amount: number]
  | readonly [operator: number, low: number, high: number];

export type TestSample = {
  readonly name: string;
  /** The recording, as 16-bit numbers. */
  readonly frames: readonly number[];
  /** Where its loop is, in frames from its own start. */
  readonly loop?: readonly [start: number, end: number];
  readonly sampleRate?: number;
  readonly originalPitch?: number;
  readonly pitchCorrection?: number;
  readonly type?: number;
};

export type TestZoneList = {
  readonly name: string;
  readonly zones: readonly (readonly TestGenerator[])[];
};

export type TestPreset = TestZoneList & { readonly bank?: number; readonly program?: number };

export type TestSoundFont = {
  readonly name?: string;
  readonly samples: readonly TestSample[];
  readonly instruments: readonly TestZoneList[];
  readonly presets: readonly TestPreset[];
};

/** The operator numbers the tests use, from the SoundFont 2.04 specification. */
export const OPERATOR = {
  pan: 17,
  attack: 34,
  release: 38,
  instrument: 41,
  keyRange: 43,
  velocityRange: 44,
  attenuation: 48,
  coarseTune: 51,
  fineTune: 52,
  sampleId: 53,
  sampleModes: 54,
  scaleTuning: 56,
  rootKey: 58,
} as const;

/** The frames of silence the specification asks for after each recording. */
const GAP_FRAMES = 46;

/** A SoundFont 2 file with the presets, instruments and recordings given, as a test needs one. */
export const soundFontBytes = ({
  name = 'Test font',
  samples,
  instruments,
  presets,
}: TestSoundFont): Uint8Array => {
  const placed = placeSamples(samples);
  const sampleData = new Uint8Array(placed.totalFrames * 2);
  const data = new DataView(sampleData.buffer);
  placed.samples.forEach(({ sample, start }) =>
    sample.frames.forEach((value, index) => data.setInt16((start + index) * 2, value, true)),
  );

  const presetLists = zoneListBytes(presets);
  const instrumentLists = zoneListBytes(instruments);
  const presetHeaders = concat([
    ...presets.map((preset, index) =>
      record(38, (view, bytes) => {
        writeName(bytes, 0, preset.name);
        view.setUint16(20, preset.program ?? index, true);
        view.setUint16(22, preset.bank ?? 0, true);
        view.setUint16(24, presetLists.firstBags[index] ?? 0, true);
      }),
    ),
    record(38, (view, bytes) => {
      writeName(bytes, 0, 'EOP');
      view.setUint16(24, presetLists.bagCount, true);
    }),
  ]);
  const instrumentHeaders = concat([
    ...instruments.map((instrument, index) =>
      record(22, (view, bytes) => {
        writeName(bytes, 0, instrument.name);
        view.setUint16(20, instrumentLists.firstBags[index] ?? 0, true);
      }),
    ),
    record(22, (view, bytes) => {
      writeName(bytes, 0, 'EOI');
      view.setUint16(20, instrumentLists.bagCount, true);
    }),
  ]);
  const sampleHeaders = concat([
    ...placed.samples.map(({ sample, start }) =>
      record(46, (view, bytes) => {
        writeName(bytes, 0, sample.name);
        const [loopStart, loopEnd] = sample.loop ?? [0, 0];
        view.setUint32(20, start, true);
        view.setUint32(24, start + sample.frames.length, true);
        view.setUint32(28, start + loopStart, true);
        view.setUint32(32, start + loopEnd, true);
        view.setUint32(36, sample.sampleRate ?? 22_050, true);
        bytes[40] = sample.originalPitch ?? 60;
        view.setInt8(41, sample.pitchCorrection ?? 0);
        view.setUint16(44, sample.type ?? 1, true);
      }),
    ),
    record(46, (_, bytes) => writeName(bytes, 0, 'EOS')),
  ]);

  return riff('sfbk', [
    list('INFO', [chunk('INAM', text(name))]),
    list('sdta', [chunk('smpl', sampleData)]),
    list('pdta', [
      chunk('phdr', presetHeaders),
      chunk('pbag', presetLists.bags),
      chunk('pmod', new Uint8Array(10)),
      chunk('pgen', presetLists.generators),
      chunk('inst', instrumentHeaders),
      chunk('ibag', instrumentLists.bags),
      chunk('imod', new Uint8Array(10)),
      chunk('igen', instrumentLists.generators),
      chunk('shdr', sampleHeaders),
    ]),
  ]);
};

/** A RIFF file of the form given holding the chunks given. */
export const riff = (form: string, chunks: readonly Uint8Array[]): Uint8Array =>
  chunk('RIFF', concat([text(form), ...chunks]));

const placeSamples = (samples: readonly TestSample[]) => {
  let totalFrames = 0;
  const placed = samples.map((sample) => {
    const start = totalFrames;
    totalFrames += sample.frames.length + GAP_FRAMES;
    return { sample, start };
  });
  return { samples: placed, totalFrames };
};

/** The bags and generators of a list of presets or instruments, and where each one's bags start. */
const zoneListBytes = (lists: readonly TestZoneList[]) => {
  const bags: Uint8Array[] = [];
  const generators: Uint8Array[] = [];
  const firstBags: number[] = [];
  for (const list of lists) {
    firstBags.push(bags.length);
    for (const zone of list.zones) {
      bags.push(record(4, (view) => view.setUint16(0, generators.length, true)));
      for (const generator of zone) generators.push(generatorBytes(generator));
    }
  }
  const bagCount = bags.length;
  bags.push(record(4, (view) => view.setUint16(0, generators.length, true)));
  generators.push(new Uint8Array(4));
  return { bags: concat(bags), generators: concat(generators), firstBags, bagCount };
};

const generatorBytes = (generator: TestGenerator): Uint8Array =>
  record(4, (view, bytes) => {
    view.setUint16(0, generator[0], true);
    if (generator.length === 3) {
      bytes[2] = generator[1];
      bytes[3] = generator[2];
    } else {
      view.setInt16(2, generator[1], true);
    }
  });

const record = (size: number, fill: (view: DataView, bytes: Uint8Array) => void): Uint8Array => {
  const bytes = new Uint8Array(size);
  fill(new DataView(bytes.buffer), bytes);
  return bytes;
};

const list = (type: string, chunks: readonly Uint8Array[]): Uint8Array =>
  chunk('LIST', concat([text(type), ...chunks]));

const chunk = (id: string, body: Uint8Array): Uint8Array => {
  const padded = body.length % 2 === 0 ? body : concat([body, new Uint8Array(1)]);
  const header = record(8, (view, bytes) => {
    bytes.set(text(id), 0);
    view.setUint32(4, body.length, true);
  });
  return concat([header, padded]);
};

const writeName = (bytes: Uint8Array, at: number, name: string) =>
  bytes.set(text(name.slice(0, 19)), at);

const text = (value: string): Uint8Array =>
  Uint8Array.from(value, (character) => character.charCodeAt(0));

const concat = (parts: readonly Uint8Array[]): Uint8Array => {
  const whole = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    whole.set(part, offset);
    offset += part.length;
  }
  return whole;
};
