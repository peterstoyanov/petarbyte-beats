import { describe, expect, it } from '@jest/globals';

import { findTheme, THEMES } from '@/domain/classics/classics';
import {
  choiceLabel,
  CODE_BLANKS,
  codeQuiz,
  nameQuiz,
  QUIZ_CHOICES,
  QUIZ_ROUNDS,
} from '@/domain/classics/quiz';
import { seededRandom } from '@/domain/random/seededRandom';

describe('Name that symphony', () => {
  it('offers the answer among choices from as many different symphonies', () => {
    for (let seed = 1; seed < 20; seed++) {
      const rounds = nameQuiz(seededRandom(seed), THEMES);
      expect(rounds).toHaveLength(QUIZ_ROUNDS);
      expect(new Set(rounds.map((round) => round.answer.work)).size).toBe(QUIZ_ROUNDS);
      for (const { answer, choices } of rounds) {
        expect(choices).toHaveLength(QUIZ_CHOICES);
        expect(choices).toContain(answer);
        expect(new Set(choices.map((choice) => choice.work)).size).toBe(QUIZ_CHOICES);
      }
    }
  });

  it('has as many rounds as there are symphonies, when asked for more', () => {
    const works = new Set(THEMES.map((theme) => theme.work)).size;
    expect(nameQuiz(seededRandom(3), THEMES, 1000)).toHaveLength(works);
  });

  it('names a choice by its composer and its symphony', () => {
    const named = (id: string) => {
      const theme = findTheme(id);
      if (theme === undefined) throw new Error(`No theme ${id}.`);
      return choiceLabel(theme, 'en');
    };
    expect(named('beethoven-5-fate')).toBe('Beethoven, Symphony No. 5');
    expect(named('beethoven-3-eroica')).toBe('Beethoven, Eroica');
    expect(named('berlioz-idee-fixe')).toBe('Berlioz, Symphonie fantastique');
  });
});

describe('codeQuiz', () => {
  it('blanks a few notes of the first pattern’s code, each among notes close to it', () => {
    const theme = findTheme('mozart-40');
    if (theme === undefined) throw new Error('No Mozart 40.');
    const lines = codeQuiz(theme, seededRandom(7));
    expect(lines[0]?.text).toBe('part1.Play(theme, 0, 2, "D#5");');
    const blanks = lines.flatMap((line) => (line.blank === undefined ? [] : [line.blank]));
    expect(blanks).toHaveLength(CODE_BLANKS);
    for (const blank of blanks) {
      expect(blank.choices).toHaveLength(QUIZ_CHOICES);
      expect(blank.choices).toContain(blank.answer);
      expect(theme.sounding[blank.noteIndex]).toBeDefined();
      expect(`${blank.before}${blank.answer}${blank.after}`).toMatch(/^part1\.Play\(.*\);$/);
    }
  });

  it('can blank a note in every theme', () => {
    for (const theme of THEMES) {
      expect(codeQuiz(theme, seededRandom(1)).some((line) => line.blank !== undefined)).toBe(true);
    }
  });
});
