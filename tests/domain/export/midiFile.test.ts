import { describe, expect, it } from '@jest/globals';

import { midiFile, variableLength } from '@/domain/export/midiFile';

import { songFrom } from '../editing/songFrom';

/** The chunks of a MIDI file: each one's four-letter type and its data. */
const chunksOf = (bytes: Uint8Array) => {
  const chunks: { type: string; data: Uint8Array }[] = [];
  for (let at = 0; at < bytes.length;) {
    const type = String.fromCharCode(...bytes.subarray(at, at + 4));
    const length = new DataView(bytes.buffer, bytes.byteOffset + at + 4, 4).getUint32(0);
    chunks.push({ type, data: bytes.subarray(at + 8, at + 8 + length) });
    at += 8 + length;
  }
  return chunks;
};

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x.X.............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(4, 2, "C4");',
);

describe('variableLength', () => {
  it('writes seven bits a byte, flagging every byte but the last', () => {
    expect(variableLength(0)).toEqual([0]);
    expect(variableLength(0x7f)).toEqual([0x7f]);
    expect(variableLength(0x80)).toEqual([0x81, 0x00]);
    expect(variableLength(480)).toEqual([0x83, 0x60]);
  });
});

describe('midiFile', () => {
  it('is a type 1 file: a tempo track and one per channel, 480 ticks a quarter', () => {
    const chunks = chunksOf(midiFile(SONG));
    expect(chunks.map(({ type }) => type)).toEqual(['MThd', 'MTrk', 'MTrk', 'MTrk']);
    expect([...(chunks[0]?.data ?? [])]).toEqual([0, 1, 0, 3, 0x01, 0xe0]);
  });

  it('sets the tempo, and names the file with its whole name', () => {
    const tempo = [...(chunksOf(midiFile(SONG))[1]?.data ?? [])];
    // 120 BPM is 500,000 microseconds a quarter.
    expect(tempo.slice(0, 7)).toEqual([0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20]);
    const name = [0xff, 0x03, 15, ...new TextEncoder().encode('PetarByte Beats')];
    expect(tempo.join()).toContain(name.join());
  });

  it("plays drums on General MIDI's drum channel, a loud hit harder, each half a step long", () => {
    const kick = [...(chunksOf(midiFile(SONG))[2]?.data ?? [])];
    const name = [0, 0xff, 0x03, 4, ...new TextEncoder().encode('kick')];
    expect(kick.slice(0, name.length)).toEqual(name);
    // Hits on steps 0 and 2: ticks 0 and 240, each ending 60 ticks later.
    expect(kick.slice(name.length)).toEqual([
      ...[0, 0x99, 36, 96],
      ...[60, 0x89, 36, 0],
      ...[0x81, 0x34, 0x99, 36, 120],
      ...[60, 0x89, 36, 0],
      ...[0, 0xff, 0x2f, 0],
    ]);
  });

  it('plays an instrument on a channel of its own, with a program like its sound', () => {
    const lead = [...(chunksOf(midiFile(SONG))[3]?.data ?? [])];
    // Pluck is program 25, a steel guitar; C4 starts on step 4 and lasts two steps.
    expect(lead.join()).toContain([0, 0xc0, 25].join());
    expect(lead.join()).toContain([0x83, 0x60, 0x90, 60, 102, 0x81, 0x70, 0x80, 60, 0].join());
  });

  it("leaves General MIDI's drum channel to the drums, and shares channels past sixteen", () => {
    const instruments = Array.from({ length: 17 }, (_, index) => `i${index}`);
    const song = songFrom(
      'var song = new Song();',
      ...instruments.map((name) => `var ${name} = song.Instrument(Instruments.Pluck);`),
    );
    // Each instrument's track opens with its name, then a program change on its channel.
    const channelOf = (track: number) => {
      const data = chunksOf(midiFile(song))[2 + track]?.data ?? new Uint8Array();
      const programChange = data.findIndex((byte) => (byte & 0xf0) === 0xc0);
      return (data[programChange] ?? 0) & 0x0f;
    };
    expect(channelOf(8)).toBe(8);
    // The tenth instrument would be on channel 9, the drums', so it moves to 10.
    expect(channelOf(9)).toBe(10);
    // Past the sixteenth channel they start over, never on the drums'.
    expect(channelOf(15)).toBe(0);
    expect(channelOf(16)).toBe(1);
    expect(instruments.map((_, track) => channelOf(track))).not.toContain(9);
  });
});
