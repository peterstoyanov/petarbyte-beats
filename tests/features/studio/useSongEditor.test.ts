import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import type { Song } from '@/domain/song/types';
import { useSongEditor } from '@/features/studio/useSongEditor';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808);',
  'var intro = song.Pattern(bars: 1);',
  'intro.Hits(kick, "x...............");',
  'var verse = song.Pattern(bars: 1);',
  'verse.Hits(kick, "....x...........");',
);
const KICK = requireChannelId('kick');

const renderEditor = () => renderHook(() => useSongEditor(SONG));

describe('useSongEditor', () => {
  it('starts on the first pattern of the song', async () => {
    const { result } = await renderEditor();
    expect(result.current.song).toBe(SONG);
    expect(result.current.pattern.name).toBe(SONG.patterns[0].name);
  });

  it('turns a rest into a hit, a long press into a loud one, and a hit back off', async () => {
    const { result } = await renderEditor();
    const hitsOfKick = () => result.current.pattern.hits[KICK]?.slice(0, 3);

    await act(() => {
      expect(result.current.tapStep({ channelId: KICK, step: 1, isLoud: false })).toBe(1);
    });
    await act(() => {
      expect(result.current.tapStep({ channelId: KICK, step: 2, isLoud: true })).toBe(2);
    });
    expect(hitsOfKick()).toEqual([1, 1, 2]);

    await act(() => {
      expect(result.current.tapStep({ channelId: KICK, step: 0, isLoud: true })).toBe(0);
    });
    expect(hitsOfKick()).toEqual([0, 1, 2]);
  });

  it('edits the pattern on screen and no other', async () => {
    const { result } = await renderEditor();
    await act(() => result.current.showPattern(requirePatternName('verse')));
    await act(() => {
      result.current.tapStep({ channelId: KICK, step: 0, isLoud: false });
    });

    const [first, verse] = result.current.song.patterns;
    expect(result.current.pattern).toBe(verse);
    expect(verse?.hits[KICK]?.slice(0, 5)).toEqual([1, 0, 0, 0, 1]);
    expect(first).toBe(SONG.patterns[0]);
  });

  it('ignores a pattern the song does not have', async () => {
    const { result } = await renderEditor();
    await act(() => result.current.showPattern(requirePatternName('chorus')));
    expect(result.current.editedPatternIndex).toBe(0);
  });

  it('sets the tempo and the swing within their limits', async () => {
    const { result } = await renderEditor();
    await act(() => result.current.setTempo(300));
    await act(() => result.current.setSwing(33));
    expect(result.current.song.bpm).toBe(240);
    expect(result.current.song.swing).toBe(35);
  });

  it('mutes and solos a channel', async () => {
    const { result } = await renderEditor();
    await act(() => result.current.toggleMute(KICK));
    await act(() => result.current.toggleSolo(KICK));
    expect(result.current.song.channels[0]?.mixer).toMatchObject({
      isMuted: true,
      isSoloed: true,
    });
  });

  it("replaces an instrument's notes", async () => {
    const withLead = songFrom(
      'var song = new Song();',
      'var lead = song.Instrument(Instruments.Pluck);',
      'lead.Play(0, 2, "C4");',
    );
    const { result } = await renderHook(() => useSongEditor(withLead));
    const lead = requireChannelId('lead');
    const [first] = withLead.patterns[0].notes[lead] ?? [];
    const moved = first === undefined ? [] : [{ ...first, step: 4 }];

    await act(() =>
      result.current.replaceNotes({
        pattern: result.current.pattern.name,
        channelId: lead,
        remove: first === undefined ? [] : [first],
        add: moved,
      }),
    );
    expect(result.current.pattern.notes[lead]).toEqual(moved);
  });

  it("transposes, clears and sets the velocity of an instrument's notes", async () => {
    const withLead = songFrom(
      'var song = new Song();',
      'var lead = song.Instrument(Instruments.Pluck);',
      'lead.Play(0, 2, "C4");',
    );
    const { result } = await renderHook(() => useSongEditor(withLead));
    const track = { pattern: result.current.pattern.name, channelId: requireChannelId('lead') };
    const notes = () => result.current.pattern.notes[track.channelId] ?? [];

    await act(() => {
      expect(result.current.transposeNotes({ ...track, semitones: 12 })).toBe(true);
    });
    expect(notes()[0]?.midi).toBe(72);
    // The pluck reaches C7 (96) at most.
    await act(() => {
      expect(result.current.transposeNotes({ ...track, semitones: 25 })).toBe(false);
    });
    expect(notes()[0]?.midi).toBe(72);

    await act(() => result.current.setVelocityAt({ ...track, step: 0, velocity: 0.3 }));
    expect(notes()[0]?.velocity).toBe(0.3);

    await act(() => result.current.clearNotes(track));
    expect(notes()).toEqual([]);
  });

  it('undoes and redoes edits', async () => {
    const { result } = await renderEditor();
    expect(result.current.canUndo).toBe(false);
    await act(() => result.current.setTempo(90));
    await act(() => result.current.setSwing(40));

    await act(() => result.current.undo());
    expect(result.current.song.swing).toBe(SONG.swing);
    expect(result.current.song.bpm).toBe(90);
    expect(result.current.canRedo).toBe(true);

    await act(() => result.current.redo());
    expect(result.current.song.swing).toBe(40);
    await act(() => result.current.undo());
    await act(() => result.current.undo());
    expect(result.current.song).toBe(SONG);
  });

  it('undoes the velocity edits of one gesture as one, and each gesture on its own', async () => {
    const withLead = songFrom(
      'var song = new Song();',
      'var lead = song.Instrument(Instruments.Pluck);',
      'lead.Play(0, 2, "C4");',
    );
    const { result } = await renderHook(() => useSongEditor(withLead));
    const track = { pattern: result.current.pattern.name, channelId: requireChannelId('lead') };
    for (const velocity of [0.5, 0.6, 0.7]) {
      await act(() => result.current.setVelocityAt({ ...track, step: 0, velocity }, 1));
    }
    const afterFirstDrag = result.current.song;
    await act(() => result.current.setVelocityAt({ ...track, step: 0, velocity: 0.3 }, 2));

    await act(() => result.current.undo());
    expect(result.current.song).toBe(afterFirstDrag);
    await act(() => result.current.undo());
    expect(result.current.song).toBe(withLead);
  });

  it('keeps the same edit functions from render to render', async () => {
    const { result } = await renderEditor();
    const before = result.current;
    await act(() => result.current.setTempo(90));
    expect(result.current.setTempo).toBe(before.setTempo);
    expect(result.current.tapStep).toBe(before.tapStep);
    expect(result.current.toggleMute).toBe(before.toggleMute);
    expect(result.current.replaceNotes).toBe(before.replaceNotes);
    expect(result.current.undo).toBe(before.undo);
  });

  it('renames and deletes a pattern by its name, whichever pattern is on screen by then', async () => {
    const { result } = await renderEditor();
    const intro = requirePatternName('intro');
    // The song playing on moves the screen to the verse while the intro is being renamed.
    await act(() => result.current.showPattern(requirePatternName('verse')));

    await act(() => {
      expect(result.current.renamePattern(intro, 'opening')).toBe('renamed');
    });
    expect(result.current.song.patterns.map((pattern) => pattern.name)).toEqual([
      'opening',
      'verse',
    ]);

    await act(() => result.current.deletePattern(requirePatternName('opening')));
    expect(result.current.song.patterns.map((pattern) => pattern.name)).toEqual(['verse']);
    expect(result.current.renamePattern(intro, 'again')).toBe('invalid');
  });

  it('adds, renames, mixes and deletes a channel', async () => {
    const { result } = await renderEditor();
    let added: ReturnType<typeof result.current.addChannel>;
    await act(() => {
      added = result.current.addChannel('clap');
    });
    expect(added).toMatchObject({ id: 'clap', kind: 'drum' });

    const clap = requireChannelId('clap');
    await act(() => {
      expect(result.current.renameChannel(clap, 'kick')).toBe('taken');
      expect(result.current.renameChannel(clap, 'snap')).toBe('renamed');
    });
    const snap = requireChannelId('snap');
    expect(result.current.song.channels.map((channel) => channel.id)).toEqual(['kick', 'snap']);

    const volume = { kind: 'mixer', setting: 'volume' } as const;
    // One drag sets the volume three times and undoes as one.
    await act(() => {
      for (const value of [0.5, 0.4, 0.3]) {
        result.current.setChannelSetting({ channelId: snap, setting: volume, value }, 1);
      }
    });
    expect(result.current.song.channels[1]?.mixer.volume).toBe(0.3);
    await act(() => result.current.undo());
    expect(result.current.song.channels[1]?.mixer.volume).toBe(0.8);

    await act(() => result.current.deleteChannel(snap));
    expect(result.current.song.channels.map((channel) => channel.id)).toEqual(['kick']);
  });

  it('sets the master, a drag of one control undoing as one', async () => {
    const { result } = await renderEditor();
    await act(() => {
      result.current.setMasterValue('reverb', 0.5, 7);
      result.current.setMasterValue('reverb', 0.3, 7);
    });
    expect(result.current.song.master.reverb).toBe(0.3);
    await act(() => result.current.undo());
    expect(result.current.song.master.reverb).toBe(SONG.master.reverb);
  });

  it('puts in a song read from its code, keeping the pattern on screen, one session undoing as one', async () => {
    const { result } = await renderEditor();
    await act(() => result.current.showPattern(requirePatternName('verse')));
    const [intro, verse] = SONG.patterns;
    if (verse === undefined) throw new Error('The song has two patterns.');
    const slower: Song = { ...SONG, bpm: 90, patterns: [verse, intro] };

    await act(() => {
      result.current.replaceSong({ ...SONG, bpm: 100 }, 'code:1');
      result.current.replaceSong(slower, 'code:1');
    });
    expect(result.current.song).toBe(slower);
    expect(result.current.pattern.name).toBe('verse');
    await act(() => result.current.undo());
    expect(result.current.song).toBe(SONG);
  });

  it('records hits and notes played now, and copies bar 1 into every bar', async () => {
    const { result } = await renderEditor();
    const intro = requirePatternName('intro');
    await act(() => {
      result.current.recordHit({ patternName: intro, step: 2, channelId: KICK }, 1);
      result.current.recordHit({ patternName: intro, step: 6, channelId: KICK }, 1);
    });
    expect(result.current.song.patterns[0].hits[KICK]?.slice(0, 3)).toEqual([1, 0, 1]);
    // One take undoes as one.
    await act(() => result.current.undo());
    expect(result.current.song.patterns[0].hits[KICK]?.slice(0, 7)).toEqual([1, 0, 0, 0, 0, 0, 0]);
    await act(() => result.current.redo());

    await act(() => result.current.setPatternBars(2));
    await act(() => result.current.copyFirstBar(KICK));
    const hits = result.current.song.patterns[0].hits[KICK];
    expect(hits?.slice(16, 19)).toEqual([1, 0, 1]);
  });
});
