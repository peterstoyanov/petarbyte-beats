import { describe, expect, it } from '@jest/globals';

import { findTopic } from '@/domain/coach/findTopic';
import { TOPICS } from '@/domain/coach/topics';

const titleFor = (question: string): string | undefined => findTopic(question, TOPICS)?.title;

describe('findTopic', () => {
  it.each([
    ['What is BPM?', 'Tempo (BPM)'],
    ['How do I make a trap beat?', 'A trap beat'],
    ['What is a chord?', 'Chords'],
    ['What is sidechain?', 'Sidechain'],
    ['how do hi-hats work', 'Hi-hats'],
    ['what are named arguments', 'Named arguments'],
    ['Why is C# called that?', 'Sharps, flats and C#'],
    ['the drums are too loud', 'The mixer'],
  ])('answers "%s" with %s', (question, title) => {
    expect(titleFor(question)).toBe(title);
  });

  it('knows a word with another ending', () => {
    expect(titleFor('chording')).toBe('Chords');
  });

  it('knows nothing of a question with no word of any topic', () => {
    expect(titleFor('what is the weather tomorrow')).toBeUndefined();
    expect(titleFor('')).toBeUndefined();
  });

  it('finds every topic by its first keyword', () => {
    for (const topic of TOPICS) {
      expect(titleFor(topic.keywords[0] ?? '')).toBe(topic.title);
    }
  });
});
