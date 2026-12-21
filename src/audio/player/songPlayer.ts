import type { AudioContext, GainNode } from 'react-native-audio-api';

import { MixingDesk } from '@/audio/mixingDesk';
import { RecordingBank, type RecordingSource } from '@/audio/recordings/recordingBank';
import { YourInstrumentPlayer } from '@/audio/recordings/yourInstrumentPlayer';
import { SampleBank } from '@/audio/samples/sampleBank';
import { HiHatChoke } from '@/audio/sounds/hiHatChoke';
import type { MidiNote } from '@/domain/music/notes';
import {
  eventsOfStep,
  scheduleSteps,
  stepAtPlayhead,
  startPlayhead,
  type Playhead,
  type ScheduledStep,
  type ScheduleSpec,
} from '@/domain/playback/scheduleSteps';
import { nearestStep, type PatternStep } from '@/domain/playback/stepping';
import type { Take } from '@/domain/recording/shapeTake';
import type { ChannelId, RecordingName } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import type { DrumChannel, InstrumentChannel, Pattern, Song } from '@/domain/song/types';
import { soundGroup } from '@/domain/sounds/catalog';
import type { YourInstrument } from '@/domain/sounds/yourInstrument';

import { playEvent, playNoteTo, type Instruments } from './playEvent';

/** How far ahead of the audio clock steps are scheduled. */
const LOOKAHEAD_SECONDS = 0.12;
/** How often the scheduler wakes up: well inside the lookahead, so no step is late. */
const TICK_MS = 25;
/** The first step plays a moment after Play, so it is never already late. */
const START_DELAY_SECONDS = 0.06;
/** A drum or note tried out by tapping it sounds this soon, as in the web studio. */
const AUDITION_DELAY_SECONDS = 0.01;
/** How long a tried-out note lasts: a bass a little shorter, as in the web studio. */
const NOTE_AUDITION_SECONDS = { bass: 0.3, other: 0.45 } as const;
/**
 * The longest a key can be held: the note is scheduled this long and cut short when the key is
 * let go. A piano has died away by then, and a string or a pad rarely is held longer.
 */
const HELD_NOTE_MAX_SECONDS = 12;
/** A key let go fades in a third of the channel's release, at least this fast, so it never clicks. */
const SHORTEST_LET_GO_SECONDS = 0.02;
/** setTargetAtTime gets nearly silent in five time constants, when the gate can be let go. */
const TIME_CONSTANTS_TO_SILENCE = 5;
/** How loud a note is heard before its instrument is kept: as a note added on the roll. */
const AUDITION_VELOCITY = 0.8;

/** What to play and how; it can change while the song plays. */
export type PlaybackSettings = Pick<
  ScheduleSpec,
  'song' | 'mode' | 'editedPatternIndex' | 'isMetronomeOn'
>;

/**
 * How a call to play ended: playing, playing with a silent piano or with drums in place of
 * recordings that are gone, or stopped before it began.
 */
export type PlayOutcome =
  'playing' | 'playing-without-piano' | 'playing-without-recordings' | 'stopped';

/** A drum to hear once, as when a step is tapped, through its channel of the song. */
export type Audition = {
  readonly song: Song;
  readonly channel: DrumChannel;
  readonly velocity: number;
};

/** A note to hear once, as when the piano roll's keys or notes are tapped. */
export type NoteAudition = {
  readonly song: Song;
  readonly channel: InstrumentChannel;
  readonly midi: MidiNote;
  readonly velocity: number;
  /** How long after now the note starts, so a phrase keeps the audio clock's time. */
  readonly delaySeconds?: number;
};

/** A note played on a key held down, as on the play screen's piano: it sounds until let go. */
export type HeldNoteSpec = Omit<NoteAudition, 'delaySeconds'>;

/** A note sounding while its key is held. */
export type HeldNote = {
  /** Lets the key go: the note fades out over its channel's release. Only the first call counts. */
  readonly release: () => void;
};

/** An instrument heard before it is kept, as one brought in from a file is, and what it plays. */
export type InstrumentAudition = {
  readonly instrument: YourInstrument;
  /** Its recordings, by the file each zone names. */
  readonly recordings: ReadonlyMap<string, Take>;
  readonly notes: readonly AuditionNote[];
};

/** A note heard on an instrument before it is kept; held as a note on the roll unless told. */
export type AuditionNote = {
  readonly midi: MidiNote;
  readonly delaySeconds: number;
  readonly seconds?: number;
};

/** One step of a pattern to hear on its own, as the web studio's step by step plays it. */
export type SingleStep = {
  readonly song: Song;
  readonly pattern: Pattern;
  readonly step: Steps;
  readonly isMetronomeOn: boolean;
};

type SongPlayerSpec = {
  readonly context: AudioContext;
  /** Told when playback had to stop because of an error, so the app can say so. */
  readonly onError: (error: unknown) => void;
  /** Where the sounds of your own are kept. */
  readonly recordingSource: RecordingSource;
};

/**
 * Plays a song: wakes up every few milliseconds, schedules the steps due soon on the audio clock,
 * and sends each one's sounds on, as the web studio does. Stop lets the sounds already scheduled,
 * a moment ahead at most, ring out, as there.
 */
export class SongPlayer {
  private readonly context: AudioContext;
  private readonly onError: (error: unknown) => void;
  private readonly instruments: Instruments;
  private settings: PlaybackSettings | undefined;
  private playhead: Playhead | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private scheduledSteps: ScheduledStep[] = [];
  /** Counts every start and stop, so a play that waited for the piano knows if it was overtaken. */
  private playCount = 0;
  private isDisposed = false;

  constructor({ context, onError, recordingSource }: SongPlayerSpec) {
    this.context = context;
    this.onError = onError;
    this.instruments = {
      context,
      desk: new MixingDesk(context),
      samples: new SampleBank(context),
      recordings: new RecordingBank(context, recordingSource),
      hiHatChoke: new HiHatChoke(),
    };
  }

  get isPlaying(): boolean {
    return this.timer !== undefined;
  }

  /**
   * Starts the song from the top. A song with a piano or another recorded sound waits for its
   * recordings first; if the piano's fail to load, the song plays without it, as in the web studio,
   * and any other recorded sound plays its synthesized recipe. A song with sounds recorded on the
   * phone waits for them too, and a drum whose recording is gone plays its own sound. A stop, or
   * another play, while it waits wins, and this one ends as 'stopped'.
   */
  async play(settings: PlaybackSettings): Promise<PlayOutcome> {
    if (this.isDisposed) throw new Error('This player has been disposed of.');
    this.stop();
    const thisPlay = this.playCount;

    // A context starts suspended on some phones until the app first plays sound.
    if (this.context.state === 'suspended') await this.context.resume();
    const [hasPiano, missingRecordings] = await Promise.all([
      this.instruments.samples.loadFor(settings.song),
      this.instruments.recordings.loadFor(settings.song),
    ]);
    if (thisPlay !== this.playCount) return 'stopped';

    // An edit made while the piano loaded came through update(), and is newer than these settings.
    const latest = this.settings ?? settings;
    this.applyMix(latest.song);
    this.settings = latest;
    this.playhead = startPlayhead(this.context.currentTime + START_DELAY_SECONDS);
    this.tick();
    this.timer = setInterval(() => this.tick(), TICK_MS);
    if (!hasPiano) return 'playing-without-piano';
    return missingRecordings.length > 0 ? 'playing-without-recordings' : 'playing';
  }

  /** Takes in an edit, or a change of mode, while the song plays or waits to start. */
  update(settings: PlaybackSettings): void {
    if (this.settings !== undefined && settings.song !== this.settings.song) {
      this.applyMix(settings.song);
      this.instruments.samples.startLoadingFor(settings.song);
      // A drum given a recording while the song plays keeps its own sound until it is in.
      this.instruments.recordings.loadFor(settings.song).catch(() => {});
    }
    this.settings = settings;
  }

  /**
   * Plays one drum hit at once, through its channel's settings, so a tap on a step can be heard.
   * A drum played from a recording loads it first, so it sounds as it does in the song. While the
   * song plays, the desk already follows its edits; otherwise it is set from this song.
   */
  async audition({ song, channel, velocity }: Audition): Promise<void> {
    if (!(await this.wakeForAudition())) return;
    await Promise.all([
      this.instruments.recordings.loadFor(song),
      this.instruments.samples.loadDrum(channel),
    ]);
    if (this.isDisposed) return;
    if (!this.isPlaying) this.applyMix(song);
    playEvent({
      instruments: this.instruments,
      event: { kind: 'hit', channel, velocity },
      time: this.context.currentTime + AUDITION_DELAY_SECONDS,
      bpm: song.bpm,
    });
  }

  /**
   * Plays one step of a pattern at once: its drums, notes and the metronome's click. Its recorded
   * sounds load first, so the step sounds as it does in the song. A play or stop that comes while
   * the context wakes or the sounds load wins, so no stray step sounds before the song.
   */
  async playStep({ song, pattern, step, isMetronomeOn }: SingleStep): Promise<void> {
    const thisStep = this.playCount;
    if (!(await this.wakeForAudition()) || this.isOvertaken(thisStep)) return;
    await Promise.all([
      this.instruments.samples.loadFor(song),
      this.instruments.recordings.loadFor(song),
    ]);
    if (this.isOvertaken(thisStep)) return;
    this.applyMix(song);
    const time = this.context.currentTime + AUDITION_DELAY_SECONDS;
    for (const event of eventsOfStep({ song, pattern, step, isMetronomeOn })) {
      playEvent({ instruments: this.instruments, event, time, bpm: song.bpm });
    }
  }

  /** Whether a play or stop came after a step was asked for, so the step should not sound. */
  private isOvertaken(step: number): boolean {
    return step !== this.playCount || this.isPlaying;
  }

  /**
   * The step a note played now is recorded on: the step sounding or the next one, whichever is
   * nearer, the next being the one that really comes next, in the next pattern of the song or
   * late by its swing. Undefined while the song is stopped.
   */
  recordingStep(): PatternStep | undefined {
    if (this.settings === undefined || this.playhead === undefined) return undefined;
    const now = this.context.currentTime;
    const next =
      this.scheduledSteps.find((scheduled) => scheduled.time > now) ??
      stepAtPlayhead({ ...this.settings, playhead: this.playhead });
    return nearestStep(this.currentStep(), next, now);
  }

  /**
   * Plays one note at once through its channel. An instrument played from recordings loads them
   * first, so the note sounds as it does in the song. If they fail to load, the piano is silent,
   * as in the web studio, and any other plays its synthesized recipe.
   */
  async auditionNote({
    song,
    channel,
    midi,
    velocity,
    delaySeconds = 0,
  }: NoteAudition): Promise<void> {
    if (!(await this.wakeForAudition())) return;
    // A failed load is tried again next time.
    await Promise.all([
      this.instruments.samples.loadInstrument(channel.sound),
      this.instruments.recordings.loadFor(song),
    ]);
    if (this.isDisposed) return;
    if (!this.isPlaying) this.applyMix(song);
    const seconds =
      soundGroup(channel.sound) === 'Bass'
        ? NOTE_AUDITION_SECONDS.bass
        : NOTE_AUDITION_SECONDS.other;
    playEvent({
      instruments: this.instruments,
      event: { kind: 'note', channel, midi, velocity, seconds },
      time: this.context.currentTime + AUDITION_DELAY_SECONDS + delaySeconds,
      bpm: song.bpm,
    });
  }

  /**
   * Loads what a song's instruments play from, and wakes the audio, so the first key pressed on
   * the play screen sounds at once rather than after the recordings load.
   */
  async prepare(song: Song): Promise<void> {
    if (!(await this.wakeForAudition())) return;
    await Promise.all([
      this.instruments.samples.loadFor(song),
      this.instruments.recordings.loadFor(song),
    ]);
    if (this.isDisposed) return;
    if (!this.isPlaying) this.applyMix(song);
  }

  /**
   * Starts a note that sounds while its key is held, as an instrument does. The note goes through
   * a gate of its own on the way to its channel; letting the key go closes the gate over the
   * channel's release, so a string holds and a piano is damped, whatever makes the sound. A key
   * let go before the note could start, while the sounds still load, plays it short.
   */
  holdNote({ song, channel, midi, velocity }: HeldNoteSpec): HeldNote {
    let gate: GainNode | undefined;
    let isReleased = false;
    const fadeSeconds = Math.max(SHORTEST_LET_GO_SECONDS, channel.releaseSeconds / 3);
    const close = (node: GainNode) => {
      const now = this.context.currentTime;
      node.gain.cancelScheduledValues(now);
      node.gain.setValueAtTime(node.gain.value, now);
      node.gain.setTargetAtTime(0, now, fadeSeconds);
      const silentAfterMs = fadeSeconds * TIME_CONSTANTS_TO_SILENCE * 1000;
      setTimeout(() => node.disconnect(), silentAfterMs);
    };
    const start = async () => {
      if (!(await this.wakeForAudition())) return;
      await Promise.all([
        this.instruments.samples.loadInstrument(channel.sound),
        this.instruments.recordings.loadFor(song),
      ]);
      if (this.isDisposed) return;
      if (!this.isPlaying) this.applyMix(song);
      const node = this.context.createGain();
      node.connect(this.instruments.desk.inputFor(channel.id));
      gate = node;
      playNoteTo({
        instruments: this.instruments,
        note: { kind: 'note', channel, midi, velocity, seconds: HELD_NOTE_MAX_SECONDS },
        time: this.context.currentTime + AUDITION_DELAY_SECONDS,
        bpm: song.bpm,
        output: node,
      });
      if (isReleased) close(node);
    };
    start().catch((error: unknown) => this.onError(error));
    return {
      release: () => {
        if (isReleased) return;
        isReleased = true;
        if (gate !== undefined) close(gate);
      },
    };
  }

  /**
   * Plays notes on an instrument that is not kept yet, straight to the speakers, as a sound
   * brought in from a file is heard before it is added.
   */
  async auditionInstrument({ instrument, recordings, notes }: InstrumentAudition): Promise<void> {
    if (!(await this.wakeForAudition())) return;
    const sounds = new Map(
      [...recordings].map(([file, take]) => {
        const sound = this.context.createBuffer(1, take.samples.length, take.sampleRate);
        sound.getChannelData(0).set(take.samples);
        return [file, sound] as const;
      }),
    );
    const player = new YourInstrumentPlayer(this.context, instrument, sounds);
    const now = this.context.currentTime + AUDITION_DELAY_SECONDS;
    for (const { midi, delaySeconds, seconds = NOTE_AUDITION_SECONDS.other } of notes) {
      player.play({
        output: this.context.destination,
        midi,
        time: now + delaySeconds,
        seconds,
        velocity: AUDITION_VELOCITY,
        release: instrument.releaseSeconds,
      });
    }
  }

  /** Forgets a sound of your own decoded before, as when it is deleted or kept anew. */
  forgetRecording(name: RecordingName): void {
    this.instruments.recordings.forget(name);
  }

  stop(): void {
    this.playCount++;
    clearInterval(this.timer);
    this.timer = undefined;
    this.settings = undefined;
    this.playhead = undefined;
    this.scheduledSteps = [];
  }

  /** How loud a channel is playing now, from 0, for the mixer's meters. */
  levelOf(channelId: ChannelId): number {
    return this.isDisposed ? 0 : this.instruments.desk.levelOf(channelId);
  }

  /** How loud the whole song is playing now, from 0, for the master's meter. */
  masterLevel(): number {
    return this.isDisposed ? 0 : this.instruments.desk.masterLevel();
  }

  /** The step sounding now, for the screen to follow; undefined before the first or when stopped. */
  currentStep(): ScheduledStep | undefined {
    const now = this.context.currentTime;
    return this.scheduledSteps.findLast((step) => step.time <= now);
  }

  /** Stops for good and takes the desk off the speakers, for when the player is closed. */
  dispose(): void {
    this.stop();
    this.isDisposed = true;
    this.instruments.desk.dispose();
  }

  /**
   * Wakes a suspended context for a sound tried out by a tap. Says whether the player is still open
   * afterwards: one closed while the context woke plays nothing, rather than sound through a desk
   * already taken off the speakers.
   */
  private async wakeForAudition(): Promise<boolean> {
    if (this.isDisposed) throw new Error('This player has been disposed of.');
    if (this.context.state === 'suspended') await this.context.resume();
    return !this.isDisposed;
  }

  private applyMix(song: Song): void {
    this.instruments.desk.applySong(song);
    this.instruments.desk.applyChannels(song.channels);
  }

  /** One wake-up of the scheduler. An error stops playback rather than repeating every tick. */
  private tick(): void {
    try {
      this.scheduleDueSteps();
    } catch (error) {
      this.stop();
      this.onError(error);
    }
  }

  private scheduleDueSteps(): void {
    if (this.settings === undefined || this.playhead === undefined) return;
    const now = this.context.currentTime;

    if (hasStalled(this.playhead, now)) {
      this.playhead = { ...this.playhead, time: now + START_DELAY_SECONDS };
      this.scheduledSteps = [];
    }

    const { steps, playhead } = scheduleSteps({
      ...this.settings,
      playhead: this.playhead,
      until: now + LOOKAHEAD_SECONDS,
    });
    const { bpm } = this.settings.song;
    for (const step of steps) {
      for (const event of step.events) {
        playEvent({ instruments: this.instruments, event, time: step.time, bpm });
      }
    }
    this.scheduledSteps = [...fromSoundingStepOn(this.scheduledSteps, now), ...steps];
    this.playhead = playhead;
  }
}

/**
 * Whether the scheduler fell far behind the clock. In the background timers stop while the audio
 * clock runs on; then the playhead moves up to the clock instead of playing every late step at
 * once. A step only a little late still plays, at once, as in the web studio.
 */
const hasStalled = (playhead: Playhead, now: number): boolean =>
  playhead.time < now - LOOKAHEAD_SECONDS;

/** The step sounding now, which the screen still shows, and the steps still to sound. */
const fromSoundingStepOn = (steps: readonly ScheduledStep[], now: number): ScheduledStep[] => {
  const sounding = steps.findLast((step) => step.time <= now);
  return steps.filter((step) => step === sounding || step.time > now);
};
