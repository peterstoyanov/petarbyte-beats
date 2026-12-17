import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer, type PlayOutcome } from '@/audio/player/songPlayer';
import type { PlayMode, ScheduledStep } from '@/domain/playback/scheduleSteps';
import { requirePatternName } from '@/domain/song/ids';
import type { DrumChannel, Song } from '@/domain/song/types';
import { useStudioPlayback } from '@/features/studio/useStudioPlayback';

import { songFrom } from '../../domain/editing/songFrom';

const LOOP = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
);
const ARRANGED = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808);',
  'var intro = song.Pattern(bars: 1);',
  'intro.Hits(kick, "x...............");',
  'var verse = song.Pattern(bars: 1);',
  'verse.Hits(kick, "....x...........");',
  'song.Arrange(intro, verse);',
);

const kickOf = (song: Song): DrumChannel => {
  const [kick] = song.channels;
  if (kick?.kind !== 'drum') throw new Error('The song has no drum channel first.');
  return kick;
};

const wrapper = ({ children }: PropsWithChildren) => <PlayerProvider>{children}</PlayerProvider>;

/** The studio's playback over a player the test watches instead of letting it sound. */
const renderPlayback = async (song: Song, outcome: PlayOutcome = 'playing') => {
  const player = {
    play: jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue(outcome),
    update: jest.spyOn(SongPlayer.prototype, 'update').mockImplementation(() => {}),
    stop: jest.spyOn(SongPlayer.prototype, 'stop'),
    audition: jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue(),
    auditionNote: jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue(),
    playStep: jest.spyOn(SongPlayer.prototype, 'playStep').mockResolvedValue(),
    currentStep: jest
      .spyOn(SongPlayer.prototype, 'currentStep')
      .mockReturnValue(undefined as ScheduledStep | undefined),
  };
  const onPatternPlaying = jest.fn();
  const view = await renderHook(
    ({ current, mode }: { current: Song; mode: PlayMode }) =>
      useStudioPlayback({ song: current, editedPatternIndex: 0, onPatternPlaying, mode }),
    {
      wrapper,
      initialProps: {
        current: song,
        mode: song.arrangement.length > 0 ? ('song' as const) : ('pattern' as const),
      },
    },
  );
  return { ...view, player, onPatternPlaying };
};

const stepAt = (patternName: string, step: number): ScheduledStep => ({
  time: 0,
  slot: 0,
  patternName: requirePatternName(patternName),
  step,
  events: [],
});

/** Lets a play's promise settle. */
const settle = () => act(async () => {});

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('useStudioPlayback', () => {
  it('plays in the mode it is given, and starts again when the mode changes', async () => {
    const { result, rerender, player } = await renderPlayback(ARRANGED);
    expect(result.current.mode).toBe('song');
    await act(() => result.current.togglePlay());
    await settle();
    expect(player.play).toHaveBeenCalledTimes(1);

    await rerender({ current: ARRANGED, mode: 'pattern' });
    await settle();
    expect(player.play).toHaveBeenCalledTimes(2);
    expect(player.play).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'pattern' }));

    // A change that is not of mode reaches the player as an update, without starting again.
    await rerender({ current: { ...ARRANGED, bpm: 90 }, mode: 'pattern' });
    expect(player.play).toHaveBeenCalledTimes(2);
    expect(player.update).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'pattern' }));
  });

  it('plays and stops', async () => {
    const { result, player } = await renderPlayback(LOOP);

    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.isPlaying).toBe(true);
    expect(player.play).toHaveBeenCalledWith({
      song: LOOP,
      mode: 'pattern',
      editedPatternIndex: 0,
      isMetronomeOn: false,
    });

    await act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(false);
    expect(player.stop).toHaveBeenCalled();
  });

  it('passes edits on while the song plays', async () => {
    const { result, rerender, player } = await renderPlayback(LOOP);
    await act(() => result.current.togglePlay());
    await settle();

    const faster = { ...LOOP, bpm: 140 };
    await rerender({ current: faster, mode: 'pattern' });
    expect(player.update).toHaveBeenLastCalledWith(expect.objectContaining({ song: faster }));
  });

  it('follows the step sounding now, and tells when the song moves on to a pattern', async () => {
    const { result, player, onPatternPlaying } = await renderPlayback(ARRANGED);
    await act(() => result.current.togglePlay());
    await settle();

    player.currentStep.mockReturnValue(stepAt('intro', 3));
    await act(() => jest.advanceTimersByTime(20));
    expect(result.current.playhead).toEqual({ patternName: 'intro', step: 3 });

    player.currentStep.mockReturnValue(stepAt('verse', 0));
    await act(() => jest.advanceTimersByTime(20));
    expect(result.current.playhead).toEqual({ patternName: 'verse', step: 0 });
    expect(onPatternPlaying.mock.calls).toEqual([['intro'], ['verse']]);

    await act(() => result.current.togglePlay());
    expect(result.current.playhead).toBeUndefined();
  });

  it('says when the piano is silent after a change of mode starts the song again', async () => {
    const { result, rerender, player } = await renderPlayback(ARRANGED);
    await act(() => result.current.togglePlay());
    await settle();
    player.play.mockResolvedValue('playing-without-piano');

    await rerender({ current: ARRANGED, mode: 'pattern' });
    await settle();
    expect(result.current.notice).toBe(
      'The piano recordings did not load, so the piano is silent.',
    );
  });

  it('says nothing when a start the user has since stopped fails', async () => {
    const { result, rerender, player } = await renderPlayback(ARRANGED);
    await act(() => result.current.togglePlay());
    await settle();
    let rejectStart: (error: Error) => void = () => {};
    player.play.mockReturnValue(
      new Promise<PlayOutcome>((_resolve, reject) => {
        rejectStart = reject;
      }),
    );

    await rerender({ current: ARRANGED, mode: 'pattern' });
    await act(() => result.current.togglePlay());
    await act(async () => rejectStart(new Error('No audio')));
    await settle();
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.notice).toBeUndefined();
  });

  it('plays with the metronome once it is on', async () => {
    const { result, player } = await renderPlayback(LOOP);
    expect(result.current.isMetronomeOn).toBe(false);
    await act(() => result.current.toggleMetronome());
    await act(() => result.current.togglePlay());
    await settle();
    expect(player.play).toHaveBeenLastCalledWith(expect.objectContaining({ isMetronomeOn: true }));
  });

  it('steps through the pattern, playing and showing each step, and stops the song first', async () => {
    const { result, player } = await renderPlayback(LOOP);
    const main = LOOP.patterns[0].name;
    await act(() => result.current.togglePlay());
    await settle();

    await act(() => result.current.stepBy(-1));
    await settle();
    expect(result.current.isPlaying).toBe(false);
    expect(player.stop).toHaveBeenCalled();
    expect(result.current.playhead).toEqual({ patternName: main, step: 15 });
    await act(() => result.current.stepBy(1));
    await settle();
    expect(result.current.playhead).toEqual({ patternName: main, step: 0 });
    expect(player.playStep).toHaveBeenLastCalledWith(
      expect.objectContaining({ step: 0, isMetronomeOn: false }),
    );

    // Playing again leaves step by step.
    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.playhead).toBeUndefined();
  });

  it('forgets a step stepped to once the pattern is made shorter than it', async () => {
    const twoBars = songFrom(
      'var song = new Song(bars: 2);',
      'var kick = song.Drum(Drums.Kick808, "x...............|x...............");',
    );
    const { result, rerender } = await renderPlayback(twoBars);
    await act(() => result.current.stepBy(-1));
    expect(result.current.playhead?.step).toBe(31);

    await rerender({ current: LOOP, mode: 'pattern' });
    expect(result.current.playhead).toBeUndefined();
    await act(() => result.current.stepBy(1));
    expect(result.current.playhead?.step).toBe(0);
  });

  it('records nowhere while the song is stopped', async () => {
    const { result } = await renderPlayback(LOOP);
    expect(result.current.recordingStep()).toBeUndefined();
  });

  it('says when the piano is silent', async () => {
    const { result } = await renderPlayback(LOOP, 'playing-without-piano');
    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.notice).toBe(
      'The piano recordings did not load, so the piano is silent.',
    );
  });

  it('says when drums play in place of recordings that are gone', async () => {
    const { result } = await renderPlayback(LOOP, 'playing-without-recordings');
    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.notice).toBe(
      'Some of your recordings are no longer on this phone, so their drums play in their place.',
    );
  });

  it('stops and says so when the song cannot play', async () => {
    const { result, player } = await renderPlayback(LOOP);
    player.play.mockRejectedValue(new Error('No audio'));
    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.notice).toBe('Playback stopped because of an error. Try again.');
  });

  it('plays a tapped drum, loud hits harder, and a rest not at all', async () => {
    const { result, player } = await renderPlayback(LOOP);
    const kick = kickOf(LOOP);

    await act(() => result.current.audition(kick, 2));
    await act(() => result.current.audition(kick, 1));
    await act(() => result.current.audition(kick, 0));
    await settle();

    expect(player.audition.mock.calls).toEqual([
      [{ song: LOOP, channel: kick, velocity: 1 }],
      [{ song: LOOP, channel: kick, velocity: 0.75 }],
    ]);
  });

  it("plays a channel's sound as Hear does, even for a channel the song has not drawn yet", async () => {
    const { result, player } = await renderPlayback(LOOP);
    const kick = kickOf(LOOP);
    const withBass = songFrom(
      'var song = new Song();',
      'var bass = song.Instrument(Instruments.SubBass);',
      'var lead = song.Instrument(Instruments.Pluck);',
    );
    const [bass, lead] = withBass.channels;
    if (bass === undefined || lead === undefined) throw new Error('The song has no instruments.');

    await act(() => result.current.hear(kick));
    await act(() => result.current.hear(bass));
    await act(() => result.current.hear(lead));
    await settle();

    expect(player.audition).toHaveBeenCalledWith({ song: LOOP, channel: kick, velocity: 0.8 });
    // An instrument climbs the song's key, C major here: a bass low, the rest in the middle.
    expect(player.auditionNote.mock.calls.map(([call]) => call.midi)).toEqual([
      36, 40, 43, 48, 60, 64, 67, 72,
    ]);
    expect(player.auditionNote.mock.calls.map(([call]) => call.delaySeconds)).toEqual([
      0, 0.14, 0.28, 0.42, 0, 0.14, 0.28, 0.42,
    ]);
    // The bass is not in the song playing, so it goes in for the desk to set it up.
    expect(player.auditionNote.mock.calls[0]?.[0].song.channels).toContain(bass);
  });

  it('reads the levels for the meters, and starts no player for them before a play', async () => {
    const { result } = await renderPlayback(LOOP);
    const levelOf = jest.spyOn(SongPlayer.prototype, 'levelOf').mockReturnValue(0.5);
    const masterLevel = jest.spyOn(SongPlayer.prototype, 'masterLevel').mockReturnValue(0.25);
    const kick = kickOf(LOOP);
    expect(result.current.levelOf(kick.id)).toBe(0);
    expect(levelOf).not.toHaveBeenCalled();

    await act(() => result.current.togglePlay());
    await settle();
    expect(result.current.levelOf(kick.id)).toBe(0.5);
    expect(result.current.masterLevel()).toBe(0.25);
    expect(masterLevel).toHaveBeenCalled();
  });

  it('plays a tapped note through its channel', async () => {
    const withLead = songFrom(
      'var song = new Song();',
      'var lead = song.Instrument(Instruments.Pluck);',
    );
    const [lead] = withLead.channels;
    if (lead?.kind !== 'instrument') throw new Error('The song has an instrument first.');
    const { result, player } = await renderPlayback(withLead);

    await act(() => result.current.auditionNote(lead, 64, 0.6));
    await settle();

    expect(player.auditionNote).toHaveBeenCalledWith({
      song: withLead,
      channel: lead,
      midi: 64,
      velocity: 0.6,
    });
  });

  it('warns a developer when a tapped drum cannot be played, and goes on', async () => {
    const { result, player } = await renderPlayback(LOOP);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    player.audition.mockRejectedValue(new Error('Disposed'));

    await act(() => result.current.audition(kickOf(LOOP), 1));
    await settle();

    expect(warn).toHaveBeenCalledWith('A tapped drum could not be played.', expect.any(Error));
    expect(result.current.notice).toBeUndefined();
  });

  it('stops the song when the studio closes, and touches no player if it never played', async () => {
    const quiet = await renderPlayback(LOOP);
    await quiet.unmount();
    expect(quiet.player.stop).not.toHaveBeenCalled();
    jest.restoreAllMocks();

    const playing = await renderPlayback(LOOP);
    await act(() => playing.result.current.togglePlay());
    await settle();
    await playing.unmount();
    expect(playing.player.stop).toHaveBeenCalled();
  });
});
