/**
 * Lines a recording of the app up with the song it plays. The simulator records the screen, not
 * the sound, so the film's sound is rendered apart and the recording is fitted to it: every step
 * the playhead takes is a change on screen, and those changes, matched to the song's steps, say
 * when each step shows in the recording. The recording does not keep perfect time, the app draws
 * a new bar a little late, so each step seen is pinned to its own moment in the song.
 */

/** One frame's change in the playhead's part of the screen. */
export type Change = {
  /** When the frame shows, in seconds of the recording. */
  readonly time: number;
  /** The middle of what changed, across the part's width from 0 to 1: where the playhead is. */
  readonly center: number;
};

/** How brightly a part of the screen was lit in a frame, from 0 for black to 1 for white. */
export type Brightness = {
  readonly time: number;
  readonly level: number;
};

/** How the beat a recording plays steps, as the app plays it. */
export type StepTiming = {
  readonly stepSeconds: number;
  /** How late swing plays every second step. */
  readonly swingSeconds: number;
  /** How many steps the beat takes to come round. */
  readonly loopSteps: number;
};

/** A step seen in the recording: when it plays in the song, and when it shows. */
export type SeenStep = {
  /**
   * In seconds of the song, from the first time the beat comes round to its first step once the
   * screen has settled.
   */
  readonly songTime: number;
  /** In seconds of the recording. */
  readonly time: number;
};

/** How a recording follows its song. */
export type PlayheadSync = {
  /** In the order they play. */
  readonly steps: readonly SeenStep[];
  /** Seconds of the recording per second of the song, overall: recordings run a little slow. */
  readonly rate: number;
  /** When the screen has stopped moving into place, and only the playhead moves on it. */
  readonly settledAt: number;
};

/** What shows the first step in a recording: the playhead coming back to it, or a light. */
export type FirstStepSign =
  | { readonly kind: 'wrap' }
  | { readonly kind: 'lights'; readonly brightness: readonly Brightness[] };

/**
 * Changes closer together than this part of a step are the screen moving, not the playhead: even
 * swung, steps come at least this far apart.
 */
const BURST_GAP_IN_STEPS = 0.6;
/** As many changes as this in a row, each close to the next, are a screen moving into place. */
const BURST_LENGTH = 3;
/**
 * How far a change may fall from its step and still count as the step while the steps' timing is
 * fitted, in seconds: the app draws the playhead on the screen's next frame, give or take its work.
 */
const STEP_TOLERANCE = 0.03;
/** The rates tried, around the song's own: recordings have run up to 3.5% slow. */
const RATES = { slowest: 0.95, fastest: 1.05, step: 0.0005 } as const;
const PHASE_STEP_SECONDS = 0.002;
/** Refits after matching the changes to steps again, each time with a better fit. */
const REFITS = 3;
/** Fewer steps than this matched is too little to fit to. */
const FEWEST_STEPS = 8;
/**
 * Stepping on, the playhead only moves along its line; coming round, it jumps back at least this
 * part of the width watched: a few characters, where the screen shows only a few.
 */
const WRAP_JUMP = 0.1;
const STEPS_PER_SWING_PAIR = 2;

/**
 * How the recording follows the song, from the changes on screen where the playhead moves and the
 * sign of the first step. Fails, rather than give a wrong answer, when they do not agree.
 */
export const syncPlayhead = ({
  changes,
  timing,
  firstStep,
}: {
  readonly changes: readonly Change[];
  readonly timing: StepTiming;
  readonly firstStep: FirstStepSign;
}): PlayheadSync => {
  const settledAt = settledTime(changes, timing);
  const afterSettling = changes.filter((change) => change.time > settledAt);
  const steadyTimes = steady(afterSettling, timing);
  const fit = fitSteps(steadyTimes, timing);
  const signs =
    firstStep.kind === 'wrap'
      ? wrapTimes(afterSettling)
      : risesOf(firstStep.brightness.filter((sample) => sample.time > settledAt));
  const firstStepInLoop = mostCommon(
    signs.map((time) => modulo(nearestStep(fit, time, timing), timing.loopSteps)),
  );
  if (firstStepInLoop === undefined) {
    throw new Error('Nothing in the recording shows the first step.');
  }
  if (timing.swingSeconds > 0 && firstStepInLoop % STEPS_PER_SWING_PAIR !== 0) {
    throw new Error('The first step falls on a swung step: the playhead and its sign disagree.');
  }
  // The song is counted from the first step's first time round with the screen settled.
  const loopsToSettling = Math.ceil(
    ((settledAt - fit.origin) / fit.rate - firstStepInLoop * timing.stepSeconds) /
      (timing.loopSteps * timing.stepSeconds),
  );
  const firstStepIndex = firstStepInLoop + loopsToSettling * timing.loopSteps;
  const steps = afterSettling.reduce<SeenStep[]>((seen, { time }) => {
    const songTime = songTimeOfStep(nearestStep(fit, time, timing) - firstStepIndex, timing);
    const last = seen.at(-1);
    // A step drawn over two frames, such as the playhead leaving the last step and then lighting
    // the first, shows once both are drawn: of the changes on one step, the last is kept.
    if (last?.songTime === songTime) seen[seen.length - 1] = { songTime, time };
    else if (last === undefined || songTime > last.songTime) seen.push({ songTime, time });
    return seen;
  }, []);
  return { steps, rate: fit.rate, settledAt };
};

/**
 * When a moment of the song shows in the recording: between two steps seen, as far between them as
 * the moment is; before the first or after the last, at the recording's overall rate.
 */
export const recordingTimeAt = (sync: PlayheadSync, songTime: number): number => {
  const nextIndex = sync.steps.findIndex((step) => step.songTime > songTime);
  const next = nextIndex === -1 ? undefined : sync.steps[nextIndex];
  const before = sync.steps[nextIndex === -1 ? sync.steps.length - 1 : nextIndex - 1];
  if (before === undefined) {
    if (next === undefined) throw new Error('No step is seen in the recording.');
    return next.time - sync.rate * (next.songTime - songTime);
  }
  if (next === undefined) return before.time + sync.rate * (songTime - before.songTime);
  const along = (songTime - before.songTime) / (next.songTime - before.songTime);
  return before.time + along * (next.time - before.time);
};

/**
 * Where in the recording a stretch of the song plays, as the song time it starts at there: the
 * first time round the beat with the screen settled from the stretch's start to its end.
 */
export const placeInRecording = ({
  sync,
  songFrom,
  seconds,
  loopSeconds,
  recordingSeconds,
}: {
  readonly sync: PlayheadSync;
  /** Where the stretch starts, in seconds from the start of a time round the beat. */
  readonly songFrom: number;
  readonly seconds: number;
  readonly loopSeconds: number;
  readonly recordingSeconds: number;
}): number => {
  const loopsToSettling = Math.floor(
    (sync.settledAt - recordingTimeAt(sync, songFrom)) / (sync.rate * loopSeconds),
  );
  let start = songFrom + loopsToSettling * loopSeconds;
  while (recordingTimeAt(sync, start) <= sync.settledAt) start += loopSeconds;
  const end = recordingTimeAt(sync, start + seconds);
  if (end > recordingSeconds) {
    throw new Error(`The recording is too short: the stretch needs it to ${end.toFixed(2)} s.`);
  }
  return start;
};

/** Times where a part of the screen lights up: from below halfway to above it. */
export const risesOf = (brightness: readonly Brightness[]): number[] => {
  const levels = brightness.map((sample) => sample.level);
  const halfway = (Math.min(...levels) + Math.max(...levels)) / 2;
  return brightness.flatMap((sample, index) => {
    const before = brightness[index - 1];
    return before !== undefined && before.level < halfway && sample.level >= halfway
      ? [sample.time]
      : [];
  });
};

/** The end of the last run of changes too quick to be steps, or 0 if there is none. */
const settledTime = (changes: readonly Change[], timing: StepTiming): number => {
  const burstGap = BURST_GAP_IN_STEPS * timing.stepSeconds;
  let settledAt = 0;
  let runStart = 0;
  changes.forEach((change, index) => {
    const before = changes[index - 1];
    if (before === undefined || change.time - before.time >= burstGap) runStart = index;
    if (index - runStart + 1 >= BURST_LENGTH) settledAt = change.time;
  });
  return settledAt;
};

/** The times of the changes the playhead alone makes: each well apart from its neighbours. */
const steady = (changes: readonly Change[], timing: StepTiming): number[] => {
  const burstGap = BURST_GAP_IN_STEPS * timing.stepSeconds;
  const isApart = (time: number, other: Change | undefined) =>
    other === undefined || Math.abs(other.time - time) >= burstGap;
  return changes
    .filter(
      (change, index) =>
        isApart(change.time, changes[index - 1]) && isApart(change.time, changes[index + 1]),
    )
    .map((change) => change.time);
};

/** Where the playhead jumps back towards the start of its line. */
const wrapTimes = (changes: readonly Change[]): number[] =>
  changes.flatMap((change, index) => {
    const before = changes[index - 1];
    return before !== undefined && before.center - change.center >= WRAP_JUMP ? [change.time] : [];
  });

type StepFit = {
  /** When the steps' count is 0 in the recording: the first step of a swing pair. */
  readonly origin: number;
  readonly rate: number;
};

/** A step's time from the count's 0, in seconds of the song, swing included. */
const songTimeOfStep = (step: number, timing: StepTiming): number =>
  step * timing.stepSeconds + (modulo(step, STEPS_PER_SWING_PAIR) === 1 ? timing.swingSeconds : 0);

/** The step nearest a time in the recording, counted from the fit's origin. */
const nearestStep = (fit: StepFit, time: number, timing: StepTiming): number => {
  const songTime = (time - fit.origin) / fit.rate;
  const pairSeconds = STEPS_PER_SWING_PAIR * timing.stepSeconds;
  const pair = Math.floor(songTime / pairSeconds);
  const intoPair = songTime - pair * pairSeconds;
  const swungStep = timing.stepSeconds + timing.swingSeconds;
  const first = pair * STEPS_PER_SWING_PAIR;
  // Of the pair's two steps and the next pair's first, the one the time falls nearest.
  if (intoPair < swungStep / 2) return first;
  if (intoPair < (swungStep + pairSeconds) / 2) return first + 1;
  return first + STEPS_PER_SWING_PAIR;
};

/** How far a time in the recording is from the step nearest it, in seconds of the recording. */
const distanceToStep = (fit: StepFit, time: number, timing: StepTiming): number =>
  Math.abs(fit.origin + fit.rate * songTimeOfStep(nearestStep(fit, time, timing), timing) - time);

/**
 * The steps' timing that the most changes fall on: every rate and phase tried, then refined to the
 * least squares through the changes it matched.
 */
const fitSteps = (times: readonly number[], timing: StepTiming): StepFit => {
  const [first] = times;
  if (first === undefined || times.length < FEWEST_STEPS) {
    throw new Error(`The playhead is seen on ${times.length} steps, too few to follow.`);
  }
  let best: StepFit = { origin: first, rate: 1 };
  let bestScore = -1;
  for (let rate: number = RATES.slowest; rate <= RATES.fastest; rate += RATES.step) {
    const pairInRecording = rate * STEPS_PER_SWING_PAIR * timing.stepSeconds;
    for (let phase = 0; phase < pairInRecording; phase += PHASE_STEP_SECONDS) {
      const fit = { origin: first - phase, rate };
      const score = times.reduce(
        (sum, time) => sum + Math.max(0, 1 - distanceToStep(fit, time, timing) / STEP_TOLERANCE),
        0,
      );
      if (score > bestScore) {
        bestScore = score;
        best = fit;
      }
    }
  }
  for (let refit = 0; refit < REFITS; refit++) best = refine(best, times, timing);
  return best;
};

/** The straight line through the changes on their steps: when the count's 0 falls, and how fast. */
const refine = (fit: StepFit, times: readonly number[], timing: StepTiming): StepFit => {
  const matched = times
    .filter((time) => distanceToStep(fit, time, timing) < STEP_TOLERANCE)
    .map((time) => ({ time, songTime: songTimeOfStep(nearestStep(fit, time, timing), timing) }));
  if (matched.length < FEWEST_STEPS) {
    throw new Error(`Only ${matched.length} changes fall on steps, too few to follow.`);
  }
  const mean = (values: readonly number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  const meanSongTime = mean(matched.map((pair) => pair.songTime));
  const meanTime = mean(matched.map((pair) => pair.time));
  const spread = matched.reduce((sum, pair) => sum + (pair.songTime - meanSongTime) ** 2, 0);
  const together = matched.reduce(
    (sum, pair) => sum + (pair.songTime - meanSongTime) * (pair.time - meanTime),
    0,
  );
  const rate = together / spread;
  return { origin: meanTime - rate * meanSongTime, rate };
};

const modulo = (value: number, divisor: number): number => ((value % divisor) + divisor) % divisor;

/** The value given most often; of those given as often, the first. */
const mostCommon = (values: readonly number[]): number | undefined => {
  const counts = new Map<number, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  let most: number | undefined;
  counts.forEach((count, value) => {
    if (most === undefined || count > (counts.get(most) ?? 0)) most = value;
  });
  return most;
};
