import { describe, expect, it } from '@jest/globals';

import { commitMessageProblem } from '../../config/commitMessage';

describe('commitMessageProblem', () => {
  it.each([
    'feat: add the piano roll',
    'fix(audio): stop the open hat when a closed one plays',
    'refactor!: rename the song model',
    'docs: explain "x" in the step strings\n\nA body says why.',
    'Merge pull request #52 from peterstoyanov/refactor/code-quality',
    "Merge branch 'main' into feat/scenery",
    'Revert "feat: add the piano roll"',
  ])('accepts %j', (message) => {
    expect(commitMessageProblem(message)).toBeUndefined();
  });

  it.each([
    ['Fix React peer dependency conflict in CI', 'is not "<type>: <summary>"'],
    ['package fix', 'is not "<type>: <summary>"'],
    ['feat: Add the piano roll', 'starts lowercase'],
    ['feat: add the piano roll.', 'ends without a period'],
    ['feature: add the piano roll', 'Types: feat,'],
    ['feat:add the piano roll', 'is not "<type>: <summary>"'],
    [`feat: ${'a'.repeat(100)}`, 'keep it to 100'],
  ])('rejects %j', (message, problem) => {
    expect(commitMessageProblem(message)).toContain(problem);
  });
});
