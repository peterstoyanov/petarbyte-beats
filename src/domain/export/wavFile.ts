const HEADER_BYTES = 44;
const FMT_CHUNK_BYTES = 16;
const PCM = 1;
const BYTES_PER_SAMPLE = 2;
const BITS_PER_SAMPLE = BYTES_PER_SAMPLE * 8;
/** The loudest 16-bit sample, as the web studio scales to. */
const FULL_SCALE = 32767;

/** Rendered sound: one list of samples, from -1 to 1, per channel, all of one length. */
export type RenderedSound = {
  readonly channels: readonly Float32Array[];
  readonly sampleRate: number;
};

/**
 * Rendered sound as a WAV file, as the web studio saves it: 16-bit PCM, the channels' samples
 * interleaved, anything past full scale clipped.
 */
export const wavFile = ({ channels, sampleRate }: RenderedSound): Uint8Array => {
  const frames = channels[0]?.length ?? 0;
  const dataBytes = frames * channels.length * BYTES_PER_SAMPLE;
  const file = new DataView(new ArrayBuffer(HEADER_BYTES + dataBytes));
  writeHeader(file, { channelCount: channels.length, sampleRate, dataBytes });

  let offset = HEADER_BYTES;
  for (let frame = 0; frame < frames; frame++) {
    for (const samples of channels) {
      const sample = Math.min(1, Math.max(-1, samples[frame] ?? 0));
      file.setInt16(offset, Math.trunc(sample * FULL_SCALE), true);
      offset += BYTES_PER_SAMPLE;
    }
  }
  return new Uint8Array(file.buffer);
};

type HeaderSpec = {
  readonly channelCount: number;
  readonly sampleRate: number;
  readonly dataBytes: number;
};

const writeHeader = (file: DataView, { channelCount, sampleRate, dataBytes }: HeaderSpec): void => {
  const blockAlign = channelCount * BYTES_PER_SAMPLE;
  writeText(file, 0, 'RIFF');
  file.setUint32(4, HEADER_BYTES - 8 + dataBytes, true);
  writeText(file, 8, 'WAVE');
  writeText(file, 12, 'fmt ');
  file.setUint32(16, FMT_CHUNK_BYTES, true);
  file.setUint16(20, PCM, true);
  file.setUint16(22, channelCount, true);
  file.setUint32(24, sampleRate, true);
  file.setUint32(28, sampleRate * blockAlign, true);
  file.setUint16(32, blockAlign, true);
  file.setUint16(34, BITS_PER_SAMPLE, true);
  writeText(file, 36, 'data');
  file.setUint32(40, dataBytes, true);
};

const writeText = (file: DataView, offset: number, text: string): void => {
  [...text].forEach((character, index) => file.setUint8(offset + index, character.charCodeAt(0)));
};
