import { describe, expect, it } from '@jest/globals';

import { HISTORY_LIMIT, recordEdit, redo, startHistory, undo } from '@/domain/editing/history';

describe('history', () => {
  it('undoes and redoes edits in order', () => {
    const edited = recordEdit(recordEdit(startHistory('a'), 'b'), 'c');
    expect(undo(edited).present).toBe('b');
    expect(undo(undo(edited)).present).toBe('a');
    expect(redo(undo(undo(edited))).present).toBe('b');
  });

  it('forgets what could be redone after a new edit', () => {
    const branched = recordEdit(undo(recordEdit(startHistory('a'), 'b')), 'c');
    expect(redo(branched)).toBe(branched);
    expect(undo(branched).present).toBe('a');
  });

  it('records nothing for an edit that changes nothing', () => {
    const history = startHistory('a');
    expect(recordEdit(history, 'a')).toBe(history);
  });

  it('gives back the same history with nothing to undo or redo', () => {
    const history = startHistory('a');
    expect(undo(history)).toBe(history);
    expect(redo(history)).toBe(history);
  });

  it('undoes edits of one merging kind in a row as one', () => {
    const dragged = recordEdit(
      recordEdit(recordEdit(startHistory(1), 2, 'velocity'), 3, 'velocity'),
      4,
      'velocity',
    );
    expect(dragged.present).toBe(4);
    expect(undo(dragged).present).toBe(1);
    // An undo ends the run: the next edit of that kind starts a new one.
    const again = recordEdit(redo(undo(dragged)), 5, 'velocity');
    expect(undo(again).present).toBe(4);
  });

  it(`keeps the last ${HISTORY_LIMIT} edits`, () => {
    let history = startHistory(0);
    for (let value = 1; value <= HISTORY_LIMIT + 10; value++) history = recordEdit(history, value);
    expect(history.past).toHaveLength(HISTORY_LIMIT);
    expect(history.past[0]).toBe(10);
  });
});
