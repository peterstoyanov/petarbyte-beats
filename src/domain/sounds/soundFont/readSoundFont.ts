import type { ByteSource } from './byteSource';

/** A file the app cannot play as a SoundFont, with the reason in words for the person. */
/** Why a file could not be read as a SoundFont. */
export type SoundFontProblem = 'notSoundFont' | 'compressed' | 'incomplete';

const PROBLEM_MESSAGES = {
  notSoundFont: 'This file is not a SoundFont.',
  compressed: 'This SoundFont keeps its recordings compressed (SF3). Save it as an SF2 file first.',
  incomplete: 'This SoundFont is incomplete.',
} as const satisfies Record<SoundFontProblem, string>;

/** A file that is not a SoundFont that can be read, with why, so it can be told in any language. */
export class SoundFontError extends Error {
  override readonly name = 'SoundFontError';

  constructor(readonly problem: SoundFontProblem) {
    super(PROBLEM_MESSAGES[problem]);
  }
}

/** One setting of a zone: a SoundFont generator, read both as a number and as a range. */
export type Generator = {
  readonly operator: number;
  /** The amount as a signed 16-bit number. */
  readonly amount: number;
  /** The amount as a range of two bytes, as the key and velocity ranges are. */
  readonly low: number;
  readonly high: number;
};

/** The settings of one zone of a preset or an instrument. */
export type GeneratorZone = readonly Generator[];

export type SoundFontPreset = {
  readonly name: string;
  readonly bank: number;
  readonly program: number;
  readonly zones: readonly GeneratorZone[];
};

export type SoundFontInstrument = {
  readonly name: string;
  readonly zones: readonly GeneratorZone[];
};

/** A recording in the file, its places counted in frames from the start of the sample data. */
export type SoundFontSample = {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly loopStart: number;
  readonly loopEnd: number;
  readonly sampleRate: number;
  /** The key the recording was made at. */
  readonly originalPitch: number;
  /** How far the recording is out of tune, in cents. */
  readonly pitchCorrection: number;
  readonly type: number;
};

/** Where the bytes of a part of the file are. */
export type ByteSpan = {
  readonly offset: number;
  readonly size: number;
};

/**
 * What a SoundFont holds, without its recordings: its presets, the instruments they are made of,
 * and where each recording is in the file, read only when one is played.
 */
export type SoundFont = {
  readonly name: string;
  /** In the order of their banks and programs, as a General MIDI player lists them. */
  readonly presets: readonly SoundFontPreset[];
  readonly instruments: readonly SoundFontInstrument[];
  readonly samples: readonly SoundFontSample[];
  /** The 16-bit recordings, one after another. */
  readonly sampleData: ByteSpan;
};

const RIFF_HEADER_BYTES = 12;
const CHUNK_HEADER_BYTES = 8;
const LIST_TYPE_BYTES = 4;
const NAME_BYTES = 20;
const PRESET_HEADER_BYTES = 38;
const BAG_BYTES = 4;
const GENERATOR_BYTES = 4;
const INSTRUMENT_HEADER_BYTES = 22;
const SAMPLE_HEADER_BYTES = 46;
/** The flag of a recording compressed as Ogg Vorbis, in the SF3 variant MuseScore made. */
const COMPRESSED_SAMPLE = 0x10;

/**
 * Reads a SoundFont 2 file's list of presets, instruments and recordings, reading only the chunks
 * that describe them: the recordings are skipped, however large. A file that is no SoundFont, is
 * cut short, or keeps its recordings compressed throws a SoundFontError.
 */
export const readSoundFont = async (source: ByteSource): Promise<SoundFont> => {
  const header = await source.read(0, RIFF_HEADER_BYTES);
  if (
    header.length < RIFF_HEADER_BYTES ||
    fourCC(header, 0) !== 'RIFF' ||
    fourCC(header, 8) !== 'sfbk'
  ) {
    throw new SoundFontError('notSoundFont');
  }
  const end = Math.min(source.size, CHUNK_HEADER_BYTES + uint32(header, 4));
  const lists = await listsIn(source, { offset: RIFF_HEADER_BYTES, size: end - RIFF_HEADER_BYTES });
  const recordingsList = lists.get('sdta');
  const descriptionList = lists.get('pdta');
  if (recordingsList === undefined || descriptionList === undefined) throw incomplete();

  const sampleData = (await chunksIn(source, recordingsList)).get('smpl');
  if (sampleData === undefined) throw incomplete();
  const description = chunksOf(await source.read(descriptionList.offset, descriptionList.size));
  const infoList = lists.get('INFO');
  const name = infoList === undefined ? '' : await titleOf(source, infoList);

  const samples = recordsOf(description.get('shdr'), SAMPLE_HEADER_BYTES, readSampleHeader);
  if (samples.some((sample) => (sample.type & COMPRESSED_SAMPLE) !== 0)) {
    throw new SoundFontError('compressed');
  }
  const presetGenerators = recordsOf(description.get('pgen'), GENERATOR_BYTES, readGenerator);
  const presetBags = recordsOf(description.get('pbag'), BAG_BYTES, readBag);
  const instrumentGenerators = recordsOf(description.get('igen'), GENERATOR_BYTES, readGenerator);
  const instrumentBags = recordsOf(description.get('ibag'), BAG_BYTES, readBag);

  const presets = withoutTerminal(
    recordsOf(description.get('phdr'), PRESET_HEADER_BYTES, readPresetHeader),
  ).map(({ header: preset, next }) => ({
    name: preset.name,
    bank: preset.bank,
    program: preset.program,
    zones: zonesOf(preset.bagIndex, next.bagIndex, presetBags, presetGenerators),
  }));
  const instruments = withoutTerminal(
    recordsOf(description.get('inst'), INSTRUMENT_HEADER_BYTES, readInstrumentHeader),
  ).map(({ header: instrument, next }) => ({
    name: instrument.name,
    zones: zonesOf(instrument.bagIndex, next.bagIndex, instrumentBags, instrumentGenerators),
  }));

  return {
    name,
    presets: [...presets].sort((a, b) => a.bank - b.bank || a.program - b.program),
    instruments,
    // The last header only ends the list.
    samples: samples.slice(0, -1),
    sampleData,
  };
};

const incomplete = () => new SoundFontError('incomplete');

type Bag = { readonly generatorIndex: number };

type Headed = { readonly name: string; readonly bagIndex: number };

/** Each header with the one after it, which says where its zones end; the last only ends. */
const withoutTerminal = <T extends Headed>(
  headers: readonly T[],
): { readonly header: T; readonly next: T }[] =>
  headers.slice(0, -1).flatMap((header, index) => {
    const next = headers[index + 1];
    return next === undefined ? [] : [{ header, next }];
  });

/** The zones in bags first to last, each the generators its bag points to. */
const zonesOf = (
  first: number,
  last: number,
  bags: readonly Bag[],
  generators: readonly Generator[],
): GeneratorZone[] =>
  Array.from({ length: Math.max(0, last - first) }, (_, offset) => {
    const from = bags[first + offset]?.generatorIndex ?? generators.length;
    const to = bags[first + offset + 1]?.generatorIndex ?? from;
    return generators.slice(from, Math.max(from, to));
  });

/** The LIST chunks inside a span, by their type, each as the span of what it holds. */
const listsIn = async (source: ByteSource, span: ByteSpan): Promise<Map<string, ByteSpan>> => {
  const lists = new Map<string, ByteSpan>();
  for (const chunk of await chunkHeadersIn(source, span)) {
    if (chunk.id !== 'LIST' || chunk.size < LIST_TYPE_BYTES) continue;
    const type = await source.read(chunk.offset, LIST_TYPE_BYTES);
    lists.set(fourCC(type, 0), {
      offset: chunk.offset + LIST_TYPE_BYTES,
      size: chunk.size - LIST_TYPE_BYTES,
    });
  }
  return lists;
};

/** The chunks inside a span, by their id, without reading what they hold. */
const chunksIn = async (source: ByteSource, span: ByteSpan): Promise<Map<string, ByteSpan>> =>
  new Map((await chunkHeadersIn(source, span)).map(({ id, ...chunk }) => [id, chunk]));

type ChunkHeader = ByteSpan & { readonly id: string };

const chunkHeadersIn = async (source: ByteSource, span: ByteSpan): Promise<ChunkHeader[]> => {
  const chunks: ChunkHeader[] = [];
  const end = span.offset + span.size;
  let offset = span.offset;
  while (offset + CHUNK_HEADER_BYTES <= end) {
    const header = await source.read(offset, CHUNK_HEADER_BYTES);
    if (header.length < CHUNK_HEADER_BYTES) break;
    const size = uint32(header, 4);
    const start = offset + CHUNK_HEADER_BYTES;
    chunks.push({ id: fourCC(header, 0), offset: start, size: Math.min(size, end - start) });
    // A chunk of an odd size is padded to an even one.
    offset = start + size + (size % 2);
  }
  return chunks;
};

/** The chunks of a list already read, by their id. */
const chunksOf = (bytes: Uint8Array): Map<string, Uint8Array> => {
  const chunks = new Map<string, Uint8Array>();
  let offset = 0;
  while (offset + CHUNK_HEADER_BYTES <= bytes.length) {
    const size = uint32(bytes, offset + 4);
    const start = offset + CHUNK_HEADER_BYTES;
    chunks.set(fourCC(bytes, offset), bytes.subarray(start, Math.min(bytes.length, start + size)));
    offset = start + size + (size % 2);
  }
  return chunks;
};

/** The SoundFont's own name, from its INFO list. */
const titleOf = async (source: ByteSource, info: ByteSpan): Promise<string> => {
  const title = (await chunksIn(source, info)).get('INAM');
  if (title === undefined) return '';
  return textOf(await source.read(title.offset, title.size), 0, title.size);
};

const recordsOf = <T>(
  chunk: Uint8Array | undefined,
  size: number,
  read: (bytes: Uint8Array, at: number) => T,
): T[] => {
  if (chunk === undefined) throw incomplete();
  return Array.from({ length: Math.floor(chunk.length / size) }, (_, index) =>
    read(chunk, index * size),
  );
};

const readPresetHeader = (bytes: Uint8Array, at: number) => ({
  name: textOf(bytes, at, NAME_BYTES),
  program: uint16(bytes, at + 20),
  bank: uint16(bytes, at + 22),
  bagIndex: uint16(bytes, at + 24),
});

const readInstrumentHeader = (bytes: Uint8Array, at: number) => ({
  name: textOf(bytes, at, NAME_BYTES),
  bagIndex: uint16(bytes, at + 20),
});

const readBag = (bytes: Uint8Array, at: number): Bag => ({ generatorIndex: uint16(bytes, at) });

const readGenerator = (bytes: Uint8Array, at: number): Generator => ({
  operator: uint16(bytes, at),
  amount: int16(bytes, at + 2),
  low: bytes[at + 2] ?? 0,
  high: bytes[at + 3] ?? 0,
});

const readSampleHeader = (bytes: Uint8Array, at: number): SoundFontSample => ({
  name: textOf(bytes, at, NAME_BYTES),
  start: uint32(bytes, at + 20),
  end: uint32(bytes, at + 24),
  loopStart: uint32(bytes, at + 28),
  loopEnd: uint32(bytes, at + 32),
  sampleRate: uint32(bytes, at + 36),
  originalPitch: bytes[at + 40] ?? 0,
  pitchCorrection: int8(bytes[at + 41] ?? 0),
  type: uint16(bytes, at + 44),
});

const viewOf = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const uint32 = (bytes: Uint8Array, at: number) => viewOf(bytes).getUint32(at, true);
const uint16 = (bytes: Uint8Array, at: number) => viewOf(bytes).getUint16(at, true);
const int16 = (bytes: Uint8Array, at: number) => viewOf(bytes).getInt16(at, true);
const int8 = (byte: number) => (byte > 127 ? byte - 256 : byte);
const fourCC = (bytes: Uint8Array, at: number) => textOf(bytes, at, 4);

/** Text of fixed length, ended early by a zero byte, as the names in a SoundFont are. */
const textOf = (bytes: Uint8Array, at: number, length: number): string => {
  let text = '';
  for (let index = at; index < at + length; index++) {
    const code = bytes[index] ?? 0;
    if (code === 0) break;
    text += String.fromCharCode(code);
  }
  return text.trim();
};
