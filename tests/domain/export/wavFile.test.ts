import { describe, expect, it } from '@jest/globals';

import { wavFile } from '@/domain/export/wavFile';

const text = (bytes: Uint8Array, from: number) =>
  String.fromCharCode(...bytes.subarray(from, from + 4));

describe('wavFile', () => {
  const left = new Float32Array([0, 1, -1, 2]);
  const right = new Float32Array([0.5, -0.5, 0, -2]);
  const bytes = wavFile({ channels: [left, right], sampleRate: 44_100 });
  const view = new DataView(bytes.buffer);

  it('is a 16-bit PCM RIFF file with the right sizes', () => {
    expect([text(bytes, 0), text(bytes, 8), text(bytes, 12), text(bytes, 36)]).toEqual([
      'RIFF',
      'WAVE',
      'fmt ',
      'data',
    ]);
    expect(bytes.length).toBe(44 + 4 * 2 * 2);
    expect(view.getUint32(4, true)).toBe(bytes.length - 8);
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(2);
    expect(view.getUint32(24, true)).toBe(44_100);
    expect(view.getUint32(28, true)).toBe(44_100 * 4);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(16);
  });

  it('interleaves the channels, scaled to 16 bits and clipped at full scale', () => {
    const samples = Array.from({ length: 8 }, (_, index) => view.getInt16(44 + index * 2, true));
    expect(samples).toEqual([0, 16383, 32767, -16383, -32767, 0, 32767, -32767]);
  });
});
