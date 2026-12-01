import { describe, expect, it } from '@jest/globals';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import {
  moveLesson,
  openLesson,
  startPlace,
  type LessonPlace,
} from '@/domain/coach/lessonProgress';
import { LESSONS, type Lesson } from '@/domain/coach/lessons';
import { plainTextOf } from '@/domain/coach/coachText';
import type { CoachContext } from '@/domain/coach/topics';
import type { Song } from '@/domain/song/types';

import { songFrom } from '../editing/songFrom';

/** The beat the last lesson works on, which starts from the beat there is. */
const OWN_BEAT = songFrom(
  'var song = new Song(bpm: 100);',
  'var kick = song.Drum(Drums.Kick909, "x...x...x...x...");',
);

const startSong = (lesson: Lesson): Song => {
  if (lesson.startCode === undefined) return OWN_BEAT;
  const result = parseSongCode(lesson.startCode);
  if (result.status !== 'parsed') throw new Error(`${lesson.title}: ${result.problem.message}`);
  return result.song;
};

const contextOf = (song: Song): CoachContext => ({ song, pattern: song.patterns[0] });

const lessonAt = (index: number): Lesson => {
  const lesson = LESSONS[index];
  if (lesson === undefined) throw new Error(`There is no lesson ${index}.`);
  return lesson;
};

describe('LESSONS', () => {
  it('starts every lesson from a beat that reads', () => {
    for (const lesson of LESSONS) expect(() => startSong(lesson)).not.toThrow();
  });

  it('can be done step by step with "Do it for me", each step met by its help', () => {
    for (const lesson of LESSONS) {
      let context = contextOf(startSong(lesson));
      for (const step of lesson.steps) {
        expect(plainTextOf(step.say(context)).length).toBeGreaterThan(0);
        if (step.goal.kind !== 'beat') continue;
        const help = step.help?.(context);
        if (help?.kind !== 'edit') throw new Error(`${lesson.title} has a step it cannot do`);
        context = contextOf(help.song);
        expect({ lesson: lesson.title, isMet: step.goal.isMet(context) }).toEqual({
          lesson: lesson.title,
          isMet: true,
        });
      }
    }
  });

  it('does not count a beat as done before the step is worked on', () => {
    for (const lesson of LESSONS) {
      const first = lesson.steps[0];
      if (first.goal.kind === 'beat')
        expect(first.goal.isMet(contextOf(startSong(lesson)))).toBe(false);
    }
  });
});

describe('moveLesson', () => {
  const pulse = lessonAt(0);
  const start = contextOf(startSong(pulse));

  it('stays until the beat is as asked, then moves on', () => {
    expect(moveLesson(LESSONS, startPlace(0), { kind: 'edit' }, start)).toEqual({ kind: 'stay' });
    const help = pulse.steps[0].help?.(start);
    const done = help?.kind === 'edit' ? contextOf(help.song) : start;
    expect(moveLesson(LESSONS, startPlace(0), { kind: 'edit' }, done)).toEqual({
      kind: 'next',
      place: { lesson: 0, step: 1, counted: 0 },
    });
  });

  it('waits for an event, counting it until it has happened often enough', () => {
    const playing: LessonPlace = { lesson: 0, step: 1, counted: 0 };
    expect(moveLesson(LESSONS, playing, { kind: 'event', event: 'step' }, start)).toEqual({
      kind: 'stay',
    });
    expect(moveLesson(LESSONS, playing, { kind: 'event', event: 'play' }, start)).toEqual({
      kind: 'next',
      place: { lesson: 0, step: 2, counted: 0 },
    });
    const stepping: LessonPlace = { lesson: 2, step: 1, counted: 2 };
    expect(moveLesson(LESSONS, stepping, { kind: 'event', event: 'step' }, start)).toEqual({
      kind: 'counted',
      place: { lesson: 2, step: 1, counted: 3 },
    });
  });

  it('moves on from a step to read only when its button is pressed, and finishes after the last', () => {
    const reading: LessonPlace = { lesson: 1, step: 2, counted: 0 };
    expect(moveLesson(LESSONS, reading, { kind: 'edit' }, start)).toEqual({ kind: 'stay' });
    expect(moveLesson(LESSONS, reading, { kind: 'read' }, start)).toEqual({ kind: 'finished' });
  });

  it('passes a step whose beat is already so when it comes', () => {
    const context = contextOf({ ...startSong(lessonAt(3)), bpm: 90, swing: 30 });
    expect(moveLesson(LESSONS, startPlace(3), { kind: 'edit' }, context)).toEqual({
      kind: 'next',
      place: { lesson: 3, step: 2, counted: 0 },
    });
  });

  it('opens a lesson on the beat there is at its first step not met already', () => {
    const twoPatterns = songFrom(
      'var song = new Song();',
      'var kick = song.Drum(Drums.Kick909);',
      'var a = song.Pattern(bars: 1);',
      'var b = song.Pattern(bars: 1);',
    );
    expect(openLesson(LESSONS, 8, contextOf(twoPatterns))).toEqual({
      kind: 'next',
      place: { lesson: 8, step: 1, counted: 0 },
    });
    expect(openLesson(LESSONS, 0, start)).toEqual({ kind: 'next', place: startPlace(0) });
  });
});
