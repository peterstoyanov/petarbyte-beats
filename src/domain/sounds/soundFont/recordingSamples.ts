import type { ByteSource } from './byteSource';
import type { RecordingToCopy } from './instrumentFromPreset';
import type { SoundFont } from './readSoundFont';

const BYTES_PER_FRAME = 2;
const FULL_SCALE = 32768;

/** A recording read out of the SoundFont, as samples from -1 to 1. */
export const recordingSamples = async (
  source: ByteSource,
  font: SoundFont,
  recording: RecordingToCopy,
): Promise<Float32Array> => {
  const frames = Math.max(0, recording.end - recording.start);
  const offset = font.sampleData.offset + recording.start * BYTES_PER_FRAME;
  const available = Math.max(0, font.sampleData.offset + font.sampleData.size - offset);
  const bytes = await source.read(offset, Math.min(frames * BYTES_PER_FRAME, available));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samples = new Float32Array(Math.floor(bytes.byteLength / BYTES_PER_FRAME));
  for (let frame = 0; frame < samples.length; frame++) {
    samples[frame] = view.getInt16(frame * BYTES_PER_FRAME, true) / FULL_SCALE;
  }
  return samples;
};
