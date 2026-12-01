import { describe, expect, it } from '@jest/globals';

import { copyFirstBar } from '@/domain/editing/firstBarEdits';
import { requireChannelId } from '@/domain/song/ids';

import { songFrom } from './songFrom';

const SONG = songFrom(
  'var song = new Song(bars: 2);',
  'var kick = song.Drum(Drums.Kick808, "x...x...........|x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
  'lead.Play(14, 4, "E4");',
  'lead.Play(20, 2, "G4");',
);
const MAIN = SONG.patterns[0].name;
const KICK = requireChannelId('kick');
const LEAD = requireChannelId('lead');

describe('copyFirstBar', () => {
  it("repeats a drum's first bar in every bar", () => {
    const hits = copyFirstBar(SONG, MAIN, KICK).patterns[0].hits[KICK];
    expect(hits?.slice(16)).toEqual(hits?.slice(0, 16));
    expect(hits?.slice(0, 16)).toEqual(SONG.patterns[0].hits[KICK]?.slice(0, 16));
  });

  it("repeats an instrument's notes that fit in bar 1, and drops the others", () => {
    const notes = copyFirstBar(SONG, MAIN, LEAD).patterns[0].notes[LEAD];
    expect(notes?.map(({ step, midi }) => [step, midi])).toEqual([
      [0, 60],
      [16, 60],
    ]);
  });

  it('leaves a pattern of one bar, or a channel it does not know, as it was', () => {
    const oneBar = songFrom(
      'var song = new Song();',
      'var kick = song.Drum(Drums.Kick808, "x...............");',
    );
    expect(copyFirstBar(oneBar, oneBar.patterns[0].name, KICK)).toBe(oneBar);
    expect(copyFirstBar(SONG, MAIN, requireChannelId('nobody'))).toBe(SONG);
  });

  it('gives the same song when copying changes nothing, so no empty undo step is recorded', () => {
    const once = copyFirstBar(SONG, MAIN, KICK);
    expect(copyFirstBar(once, MAIN, KICK)).toBe(once);
    const notesOnce = copyFirstBar(SONG, MAIN, LEAD);
    expect(copyFirstBar(notesOnce, MAIN, LEAD)).toBe(notesOnce);
  });
});
