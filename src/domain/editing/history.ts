/** How many edits can be undone, as in the web studio. */
export const HISTORY_LIMIT = 100;

/** A value with the edits that led to it, to step back through, and the undone ones to redo. */
export type History<Value> = {
  readonly present: Value;
  readonly past: readonly Value[];
  readonly future: readonly Value[];
  /**
   * What kind of edit made the present, when edits of that kind run together into one undo, as a
   * drag of the velocity lane does; undefined otherwise.
   */
  readonly mergingKind: string | undefined;
};

export const startHistory = <Value>(present: Value): History<Value> => ({
  present,
  past: [],
  future: [],
  mergingKind: undefined,
});

/**
 * The history after an edit. An edit that changes nothing leaves it as it was; any other clears
 * what could be redone. Edits of the same merging kind, one after another, undo as one.
 */
export const recordEdit = <Value>(
  history: History<Value>,
  next: Value,
  mergingKind?: string,
): History<Value> => {
  if (next === history.present) return history;
  if (mergingKind !== undefined && mergingKind === history.mergingKind) {
    return { ...history, present: next, future: [] };
  }
  return {
    present: next,
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    future: [],
    mergingKind,
  };
};

/** The history with its last edit undone; the same history when there is nothing to undo. */
export const undo = <Value>(history: History<Value>): History<Value> => {
  const previous = history.past.at(-1);
  if (previous === undefined) return history;
  return {
    present: previous,
    past: history.past.slice(0, -1),
    future: [history.present, ...history.future],
    mergingKind: undefined,
  };
};

/** The history with the last undone edit made again; the same history when there is none. */
export const redo = <Value>(history: History<Value>): History<Value> => {
  const [next, ...rest] = history.future;
  if (next === undefined) return history;
  return {
    present: next,
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    future: rest,
    mergingKind: undefined,
  };
};
