import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AnalyserNode, AudioContext, AudioParam, GainNode } from 'react-native-audio-api';

import * as metronome from '@/audio/metronome';
import { MixingDesk } from '@/audio/mixingDesk';
import { SongPlayer, type PlaybackSettings } from '@/audio/player/songPlayer';
import { NO_RECORDINGS } from '@/audio/recordings/recordingBank';
import { DrumSampler } from '@/audio/samples/drumSampler';
import { InstrumentSampler } from '@/audio/samples/instrumentSampler';
import * as drumKit from '@/audio/sounds/drums/drumKit';
import * as instrumentRack from '@/audio/sounds/instruments/instrumentRack';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { requireChannelId, requireRecordingName } from '@/domain/song/ids';
import type { DrumChannel, InstrumentChannel, Song } from '@/domain/song/types';

const songFrom = (...lines: string[]): Song => {
  const result = parseSongCode(lines.join('\n'));
  if (result.status !== 'parsed') throw new Error(result.problem.message);
  return result.song;
};

/** A kick on every step at 120 BPM: one hit every 0.125 s, each with one burst of noise. */
const KICKS = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "xxxxxxxxxxxxxxxx");',
);

const settingsFor = (song: Song): PlaybackSettings => ({
  song,
  mode: 'pattern',
  editedPatternIndex: 0,
  isMetronomeOn: false,
});

/** A player on a context whose clock the test moves, counting the drum hits it plays. */
const playerOnClock = () => {
  const context = new AudioContext();
  let now = 0;
  jest.spyOn(context, 'currentTime', 'get').mockImplementation(() => now);
  const noise = jest.spyOn(context, 'createBufferSource');
  const onError = jest.fn();
  const player = new SongPlayer({ context, onError, recordingSource: NO_RECORDINGS });
  /** Moves the audio clock and lets the scheduler wake up once. */
  const advanceTo = (seconds: number) => {
    now = seconds;
    jest.advanceTimersByTime(25);
  };
  return { context, player, onError, advanceTo, hits: () => noise.mock.calls.length };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('SongPlayer', () => {
  it('schedules what is due straight away when it starts', async () => {
    const { player, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    // The first step plays at 0.06 s; the next, at 0.185 s, is past the 0.12 s lookahead.
    expect(player.isPlaying).toBe(true);
    expect(hits()).toBe(1);
  });

  it('keeps scheduling a little ahead as the clock moves', async () => {
    const { player, advanceTo, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    advanceTo(0.2);
    // Steps up to 0.32 s are due: 0.185, a little late now, still plays rather than being skipped,
    // and then 0.31.
    expect(hits()).toBe(3);
  });

  it('stops scheduling when stopped', async () => {
    const { player, advanceTo, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    player.stop();
    advanceTo(1);
    expect(player.isPlaying).toBe(false);
    expect(hits()).toBe(1);
  });

  it('plays edits made while the song plays from the next step', async () => {
    const { player, advanceTo, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    player.update(settingsFor(songFrom('var song = new Song(bpm: 120);')));
    advanceTo(1);
    expect(hits()).toBe(1);
  });

  it('follows the step that is sounding now', async () => {
    const { player, advanceTo } = playerOnClock();
    await player.play(settingsFor(KICKS));
    expect(player.currentStep()).toBeUndefined();
    advanceTo(0.2);
    expect(player.currentStep()?.step).toBe(1);
  });

  it('records on the step sounding, or the next once it is half over, and nowhere when stopped', async () => {
    const { player, advanceTo } = playerOnClock();
    expect(player.recordingStep()).toBeUndefined();
    await player.play(settingsFor(KICKS));
    const main = KICKS.patterns[0].name;
    // The first step sounds from 0.06 s and lasts 0.125 s.
    advanceTo(0.1);
    expect(player.recordingStep()).toEqual({ patternName: main, step: 0 });
    advanceTo(0.13);
    expect(player.recordingStep()).toEqual({ patternName: main, step: 1 });
  });

  it('records on the first step of the next pattern after the last of one, in song mode', async () => {
    const { player, advanceTo } = playerOnClock();
    const parts = songFrom(
      'var song = new Song(bpm: 120);',
      'var kick = song.Drum(Drums.Kick808);',
      'var intro = song.Pattern(bars: 1);',
      'var verse = song.Pattern(bars: 1);',
      'song.Arrange(intro, verse);',
    );
    await player.play({ ...settingsFor(parts), mode: 'song' });
    // Step 15 of the intro sounds from 0.06 + 15 x 0.125 = 1.935 s; the verse starts at 2.06 s.
    for (let time = 0.05; time < 2.02; time += 0.05) advanceTo(time);
    advanceTo(2.02);
    expect(player.recordingStep()).toEqual({ patternName: 'verse', step: 0 });
  });

  it('plays no single step once the song plays', async () => {
    const { player, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    const before = hits();
    await player.playStep({
      song: KICKS,
      pattern: KICKS.patterns[0],
      step: 4,
      isMetronomeOn: false,
    });
    expect(hits()).toBe(before);
  });

  it('plays one step on its own, with the click of the metronome', async () => {
    const { player, hits } = playerOnClock();
    const click = jest.spyOn(metronome, 'playClick');
    const settings = { song: KICKS, pattern: KICKS.patterns[0], step: 4 };
    await player.playStep({ ...settings, isMetronomeOn: false });
    expect(hits()).toBe(1);
    expect(click).not.toHaveBeenCalled();
    await player.playStep({ ...settings, isMetronomeOn: true });
    expect(hits()).toBe(2);
    expect(click).toHaveBeenCalled();
    expect(player.isPlaying).toBe(false);
  });

  it('plays a step with its recorded sounds loaded, as the song plays it', async () => {
    const marimba = songFrom(
      'var song = new Song();',
      'var keys = song.Instrument(Instruments.Marimba);',
      'keys.Play(4, 1, "C4");',
    );
    const { player } = playerOnClock();
    let letThrough = () => {};
    const load = jest.spyOn(InstrumentSampler.prototype, 'load').mockReturnValue(
      new Promise<void>((resolve) => {
        letThrough = resolve;
      }),
    );
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');

    const step = player.playStep({
      song: marimba,
      pattern: marimba.patterns[0],
      step: 4,
      isMetronomeOn: false,
    });
    await Promise.resolve();
    expect(load).toHaveBeenCalled();
    expect(playNoteStart).not.toHaveBeenCalled();
    letThrough();
    await step;
    expect(playNoteStart).toHaveBeenCalledTimes(1);
  });

  it('moves up to the clock after the app was in the background', async () => {
    const { player, advanceTo, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    // Ten seconds pass with no timers: 80 steps' worth. Only those due from now on are played.
    advanceTo(10);
    expect(hits()).toBe(2);
    expect(player.currentStep()).toBeUndefined();
  });

  it('stops and says why when a tick goes wrong, instead of failing every 25 ms', async () => {
    const { player, onError, advanceTo } = playerOnClock();
    await player.play(settingsFor(KICKS));
    player.update(settingsFor({ ...KICKS, bpm: 0 }));
    advanceTo(0.2);
    expect(player.isPlaying).toBe(false);
    expect(onError).toHaveBeenCalledWith(expect.any(RangeError));
  });

  it('switches from the pattern to the arrangement while it plays', async () => {
    const parts = songFrom(
      'var song = new Song(bpm: 120);',
      'var kick = song.Drum(Drums.Kick808);',
      'var intro = song.Pattern(bars: 1);',
      'var drop = song.Pattern(bars: 1);',
      'drop.Hits(kick, "xxxxxxxxxxxxxxxx");',
      'song.Arrange(drop);',
    );
    const { player, advanceTo, hits } = playerOnClock();
    await player.play(settingsFor(parts));
    expect(hits()).toBe(0);
    player.update({ ...settingsFor(parts), mode: 'song' });
    advanceTo(0.2);
    expect(hits()).toBeGreaterThan(0);
  });

  it('refuses to play once disposed of', async () => {
    const { player } = playerOnClock();
    player.dispose();
    await expect(player.play(settingsFor(KICKS))).rejects.toThrow('disposed');
  });

  it('reads silence for the meters once disposed of, touching no audio node', async () => {
    const { player } = playerOnClock();
    const read = jest.spyOn(AnalyserNode.prototype, 'getFloatTimeDomainData');
    player.dispose();
    expect(player.levelOf(requireChannelId('kick'))).toBe(0);
    expect(player.masterLevel()).toBe(0);
    expect(read).not.toHaveBeenCalled();
    read.mockRestore();
  });

  it('wakes a suspended context before it plays', async () => {
    const { context, player } = playerOnClock();
    jest.spyOn(context, 'state', 'get').mockReturnValue('suspended');
    const resume = jest.spyOn(context, 'resume');
    await player.play(settingsFor(KICKS));
    expect(resume).toHaveBeenCalled();
  });
});

describe('SongPlayer auditions', () => {
  const kickOf = (song: Song): DrumChannel => {
    const [kick] = song.channels;
    if (kick?.kind !== 'drum') throw new Error('The song has no drum channel first.');
    return kick;
  };
  const audition = { song: KICKS, channel: kickOf(KICKS), velocity: 0.75 };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  /** The times the context's noise bursts were told to start. */
  const watchStarts = (context: AudioContext): number[] => {
    const starts: number[] = [];
    // The clock's own spy already wraps createBufferSource, so the sources' shared start is watched.
    const sourcePrototype: { start: (when?: number) => void } = Object.getPrototypeOf(
      context.createBufferSource(),
    );
    jest.spyOn(sourcePrototype, 'start').mockImplementation((when = 0) => {
      starts.push(when);
    });
    return starts;
  };

  it('plays the drum once, a moment from now', async () => {
    const { context, player, advanceTo } = playerOnClock();
    const starts = watchStarts(context);
    advanceTo(2);
    await player.audition(audition);
    expect(starts).toEqual([2.01]);
    expect(player.isPlaying).toBe(false);
  });

  it("sets the desk from the song when nothing plays, and leaves it to playback's edits otherwise", async () => {
    const { player } = playerOnClock();
    const applySong = jest.spyOn(MixingDesk.prototype, 'applySong');
    await player.audition(audition);
    expect(applySong).toHaveBeenCalledTimes(1);

    await player.play(settingsFor(KICKS));
    applySong.mockClear();
    await player.audition(audition);
    expect(applySong).not.toHaveBeenCalled();
  });

  it('wakes a suspended context first', async () => {
    const { context, player } = playerOnClock();
    jest.spyOn(context, 'state', 'get').mockReturnValue('suspended');
    const resume = jest.spyOn(context, 'resume');
    await player.audition(audition);
    expect(resume).toHaveBeenCalled();
  });

  it('refuses once disposed of', async () => {
    const { player } = playerOnClock();
    player.dispose();
    await expect(player.audition(audition)).rejects.toThrow('disposed');
  });

  it('plays a drum from its recording the first time it is tapped, as the song plays it', async () => {
    const tambourine = songFrom(
      'var song = new Song();',
      'var tamb = song.Drum(Drums.Tambourine);',
    );
    const { player } = playerOnClock();
    const recorded = jest.spyOn(DrumSampler.prototype, 'play');
    const synthesized = jest.spyOn(drumKit, 'playDrumHit');

    await player.audition({ song: tambourine, channel: kickOf(tambourine), velocity: 0.75 });

    expect(recorded).toHaveBeenCalledTimes(1);
    expect(synthesized).not.toHaveBeenCalled();
  });
});

/** A song with nothing in it, so a play of it sounds nothing. */
const SILENCE = songFrom('var song = new Song(bpm: 120);');

const neverDrum = (): never => {
  throw new Error('The song has no drum channel first.');
};

describe('SongPlayer auditions notes', () => {
  const INSTRUMENTS_SONG = songFrom(
    'var song = new Song(bpm: 120);',
    'var lead = song.Instrument(Instruments.Pluck);',
    'var bass = song.Instrument(Instruments.SubBass);',
    'var keys = song.Instrument(Instruments.GrandPiano);',
  );
  const channel = (id: string): InstrumentChannel => {
    const found = INSTRUMENTS_SONG.channels.find((candidate) => candidate.id === id);
    if (found?.kind !== 'instrument') throw new Error(`The song has no instrument ${id}.`);
    return found;
  };
  const hear = (player: SongPlayer, id: string) =>
    player.auditionNote({ song: INSTRUMENTS_SONG, channel: channel(id), midi: 60, velocity: 0.75 });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('plays the note once, a moment from now, a bass a little shorter', async () => {
    const { player, advanceTo } = playerOnClock();
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    advanceTo(2);
    await hear(player, 'lead');
    await hear(player, 'bass');

    expect(playNoteStart.mock.calls.map(([spec]) => [spec.time, spec.note.seconds])).toEqual([
      [2.01, 0.45],
      [2.01, 0.3],
    ]);
    expect(playNoteStart.mock.calls[0]?.[0].note).toMatchObject({ midi: 60, velocity: 0.75 });
  });

  it('starts a note later on the audio clock when asked, so a phrase keeps time', async () => {
    const { player, advanceTo } = playerOnClock();
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    advanceTo(2);
    await player.auditionNote({
      song: INSTRUMENTS_SONG,
      channel: channel('lead'),
      midi: 64,
      velocity: 0.75,
      delaySeconds: 0.25,
    });
    expect(playNoteStart.mock.calls[0]?.[0].time).toBeCloseTo(2.26);
  });

  it('starts loading the piano for a piano note, and only then', async () => {
    const { player } = playerOnClock();
    const load = jest.spyOn(InstrumentSampler.prototype, 'load').mockResolvedValue();
    await hear(player, 'lead');
    expect(load).not.toHaveBeenCalled();
    await hear(player, 'keys');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('plays a recorded instrument from its recordings the first time it is tried out', async () => {
    const marimba = songFrom(
      'var song = new Song();',
      'var keys = song.Instrument(Instruments.Marimba);',
    );
    const keys = marimba.channels[0];
    if (keys?.kind !== 'instrument') throw new Error('The song has an instrument first.');
    const { player } = playerOnClock();
    let letThrough = () => {};
    jest.spyOn(InstrumentSampler.prototype, 'load').mockReturnValue(
      new Promise<void>((resolve) => {
        letThrough = resolve;
      }),
    );
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');

    const note = player.auditionNote({ song: marimba, channel: keys, midi: 60, velocity: 0.75 });
    await Promise.resolve();
    expect(playNoteStart).not.toHaveBeenCalled();
    letThrough();
    await note;
    expect(playNoteStart).toHaveBeenCalledTimes(1);
  });

  it('is not stopped by a piano that fails to load', async () => {
    const { player } = playerOnClock();
    jest.spyOn(InstrumentSampler.prototype, 'load').mockRejectedValue(new Error('No file'));
    await expect(hear(player, 'keys')).resolves.toBeUndefined();
  });

  it('refuses once disposed of', async () => {
    const { player } = playerOnClock();
    player.dispose();
    await expect(hear(player, 'lead')).rejects.toThrow('disposed');
  });

  it('plays nothing when the player closes while the context wakes', async () => {
    const { context, player } = playerOnClock();
    jest.spyOn(context, 'state', 'get').mockReturnValue('suspended');
    let wake: () => void = () => {};
    jest.spyOn(context, 'resume').mockReturnValue(
      new Promise<undefined>((resolve) => {
        wake = () => resolve(undefined);
      }),
    );
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    const playDrumHit = jest.spyOn(drumKit, 'playDrumHit');

    const note = hear(player, 'lead');
    const drum = player.audition({
      song: KICKS,
      channel: KICKS.channels[0]?.kind === 'drum' ? KICKS.channels[0] : neverDrum(),
      velocity: 1,
    });
    player.dispose();
    wake();

    await expect(Promise.all([note, drum])).resolves.toEqual([undefined, undefined]);
    expect(playNoteStart).not.toHaveBeenCalled();
    expect(playDrumHit).not.toHaveBeenCalled();
  });
});

describe('SongPlayer and the piano', () => {
  const PIANO = songFrom(
    'var song = new Song();',
    'var keys = song.Instrument(Instruments.GrandPiano);',
    'keys.Play(0, 4, "C4");',
  );

  it('loads the piano recordings before a song with a piano plays', async () => {
    const { context, player } = playerOnClock();
    const decode = jest.spyOn(context, 'decodeAudioData');
    expect(await player.play(settingsFor(PIANO))).toBe('playing');
    expect(decode).toHaveBeenCalled();
  });

  it('plays without the piano when its recordings fail to load', async () => {
    const { context, player } = playerOnClock();
    jest.spyOn(context, 'decodeAudioData').mockRejectedValue(new Error('No such file'));
    expect(await player.play(settingsFor(PIANO))).toBe('playing-without-piano');
    expect(player.isPlaying).toBe(true);
  });

  it('starts loading the piano when a piano comes into the song while it plays', async () => {
    const { player } = playerOnClock();
    const load = jest.spyOn(InstrumentSampler.prototype, 'load').mockResolvedValue();
    await player.play(settingsFor(KICKS));
    expect(load).not.toHaveBeenCalled();

    player.update(settingsFor({ ...KICKS, channels: [...KICKS.channels, ...PIANO.channels] }));
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('does not load the piano for a song without one', async () => {
    const { context, player } = playerOnClock();
    const decode = jest.spyOn(context, 'decodeAudioData');
    await player.play(settingsFor(KICKS));
    expect(decode).not.toHaveBeenCalled();
  });
});

describe('SongPlayer and recordings', () => {
  const RECORDED = songFrom(
    'var song = new Song(bpm: 120);',
    'var low = song.Drum(Drums.Kick808, "x...............");',
    'low.Recording = "low-1";',
  );

  it('plays a song whose recordings load', async () => {
    const { context, player } = playerOnClock();
    const decode = jest.spyOn(context, 'decodeAudioData');
    expect(await player.play(settingsFor(RECORDED))).toBe('playing');
    expect(decode).toHaveBeenCalled();
  });

  it('plays the drums in place of recordings that are gone', async () => {
    const { context, player } = playerOnClock();
    jest.spyOn(context, 'decodeAudioData').mockRejectedValue(new Error('No such file'));
    expect(await player.play(settingsFor(RECORDED))).toBe('playing-without-recordings');
    expect(player.isPlaying).toBe(true);
  });
  it('decodes a recording afresh once it is forgotten, as when it is kept anew', async () => {
    const { context, player } = playerOnClock();
    const decode = jest.spyOn(context, 'decodeAudioData');
    await player.play(settingsFor(RECORDED));
    player.stop();
    await player.play(settingsFor(RECORDED));
    expect(decode).toHaveBeenCalledTimes(1);

    player.stop();
    player.forgetRecording(requireRecordingName('low-1'));
    await player.play(settingsFor(RECORDED));
    expect(decode).toHaveBeenCalledTimes(2);
  });

  it('plays an instrument brought in before it is kept, from its recordings', async () => {
    const { context, player } = playerOnClock();
    const sources = jest.spyOn(context, 'createBufferSource');
    const buffers = jest.spyOn(context, 'createBuffer');
    await player.auditionInstrument({
      instrument: {
        zones: [
          {
            file: '0.wav',
            lowKey: 0,
            highKey: 127,
            lowVelocity: 0,
            highVelocity: 127,
            rootKey: 60,
            centsPerKey: 100,
            cents: 0,
            gain: 1,
            pan: 0,
            attackSeconds: 0,
            decaySeconds: 0,
            sustainLevel: 1,
          },
        ],
        releaseSeconds: 0.3,
      },
      recordings: new Map([['0.wav', { samples: new Float32Array(100), sampleRate: 44_100 }]]),
      notes: [
        { midi: 60, delaySeconds: 0 },
        { midi: 64, delaySeconds: 0.14, seconds: 0.2 },
      ],
    });
    expect(buffers).toHaveBeenCalledWith(1, 100, 44_100);
    expect(sources).toHaveBeenCalledTimes(2);
  });
});

describe('SongPlayer while the piano loads', () => {
  const PIANO = songFrom(
    'var song = new Song();',
    'var keys = song.Instrument(Instruments.GrandPiano);',
    'keys.Play(0, 4, "C4");',
  );

  /** Holds the piano's recordings back until the test lets them through. */
  const slowPiano = (context: AudioContext) => {
    let release = () => {};
    const ready = new Promise<void>((resolve) => {
      release = resolve;
    });
    const decode = context.decodeAudioData.bind(context);
    jest.spyOn(context, 'decodeAudioData').mockImplementation(async (input) => {
      await ready;
      return decode(input);
    });
    return { letThrough: () => release() };
  };

  it('does not start when stopped while it waits', async () => {
    const { context, player } = playerOnClock();
    const piano = slowPiano(context);
    const playing = player.play(settingsFor(PIANO));
    player.stop();
    piano.letThrough();
    expect(await playing).toBe('stopped');
    expect(player.isPlaying).toBe(false);
  });

  it('plays an edit made while the piano was loading, not the settings it started with', async () => {
    const { context, player, advanceTo, hits } = playerOnClock();
    const piano = slowPiano(context);
    const playing = player.play(settingsFor(PIANO));
    // While it waits, the studio passes on an edit: here the song becomes all kicks.
    player.update(settingsFor(KICKS));
    piano.letThrough();

    expect(await playing).toBe('playing');
    advanceTo(0.2);
    // Three kicks by 0.32 s; the piano song would have sounded its one note only.
    expect(hits()).toBe(3);
  });

  it('forgets settings passed on after it stopped once it plays again', async () => {
    const { player, hits } = playerOnClock();
    await player.play(settingsFor(KICKS));
    player.stop();
    player.update(settingsFor(KICKS));
    await player.play(settingsFor(SILENCE));
    expect(hits()).toBe(1);
  });

  it('lets the later of two plays win, with one timer only', async () => {
    const { context, player, advanceTo, hits } = playerOnClock();
    const piano = slowPiano(context);
    const first = player.play(settingsFor(PIANO));
    const second = player.play(settingsFor(KICKS));
    piano.letThrough();

    expect(await first).toBe('stopped');
    expect(await second).toBe('playing');
    advanceTo(0.2);
    // One timer: three kicks by 0.32 s, not six.
    expect(hits()).toBe(3);
  });
});

describe('SongPlayer holds notes', () => {
  const KEYS_SONG = songFrom(
    'var song = new Song(bpm: 120);',
    'var lead = song.Instrument(Instruments.Pluck);',
  );
  const lead = (() => {
    const found = KEYS_SONG.channels[0];
    if (found?.kind !== 'instrument') throw new Error('The song has an instrument first.');
    return found;
  })();
  const flush = async () => {
    for (let turn = 0; turn < 5; turn++) await Promise.resolve();
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sounds a note held, through a gate of its own on the way to its channel', async () => {
    const { context, player, advanceTo } = playerOnClock();
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    const createGain = jest.spyOn(context, 'createGain');
    advanceTo(1);
    player.holdNote({ song: KEYS_SONG, channel: lead, midi: 64, velocity: 0.8 });
    await flush();

    expect(playNoteStart).toHaveBeenCalledTimes(1);
    const spec = playNoteStart.mock.calls[0]?.[0];
    expect(spec?.time).toBeCloseTo(1.01);
    expect(spec?.note).toMatchObject({ midi: 64, velocity: 0.8, seconds: 12 });
    // The gate is a gain of its own, not the channel's input on the desk.
    expect(createGain.mock.results.map((result) => result.value)).toContain(spec?.output);
  });

  it('fades the note out over its release when the key is let go, once', async () => {
    const { player, advanceTo } = playerOnClock();
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    advanceTo(1);
    const held = player.holdNote({ song: KEYS_SONG, channel: lead, midi: 64, velocity: 0.8 });
    await flush();
    const gate = playNoteStart.mock.calls[0]?.[0].output;
    if (!(gate instanceof GainNode)) throw new Error('No gate was made.');
    const fade = jest.spyOn(gate.gain, 'setTargetAtTime');
    const disconnect = jest.spyOn(gate, 'disconnect');

    advanceTo(2);
    held.release();
    held.release();
    expect(fade).toHaveBeenCalledTimes(1);
    expect(fade).toHaveBeenCalledWith(0, 2, lead.releaseSeconds / 3);
    jest.advanceTimersByTime(1000);
    expect(disconnect).toHaveBeenCalled();
  });

  it('plays a key let go before its sounds were ready, short', async () => {
    const { player } = playerOnClock();
    const playNoteStart = jest.spyOn(instrumentRack, 'playNoteStart');
    const fade = jest.spyOn(AudioParam.prototype, 'setTargetAtTime');
    const held = player.holdNote({ song: KEYS_SONG, channel: lead, midi: 64, velocity: 0.8 });
    held.release();
    expect(playNoteStart).not.toHaveBeenCalled();
    await flush();
    expect(playNoteStart).toHaveBeenCalledTimes(1);
    expect(fade).toHaveBeenCalledWith(0, expect.any(Number), lead.releaseSeconds / 3);
  });

  it('loads a song’s instruments ahead, so the first key sounds at once', async () => {
    const { player } = playerOnClock();
    const load = jest.spyOn(InstrumentSampler.prototype, 'load').mockResolvedValue();
    const piano = songFrom(
      'var song = new Song(bpm: 120);',
      'var keys = song.Instrument(Instruments.GrandPiano);',
    );
    await player.prepare(piano);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
