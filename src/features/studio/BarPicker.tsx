import { useState, type FC } from 'react';

import { STEPS_PER_BAR } from '@/domain/song/limits';
import type { Pattern } from '@/domain/song/types';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

export type ShownBar = {
  /** Counted from 0. */
  readonly shown: number;
  readonly pick: (bar: number) => void;
};

/**
 * The bar a view of the pattern shows: the one picked last, and while the pattern plays, the bar
 * playing, so the view follows the music. A bar picked while it plays holds until the pattern
 * stops. Another pattern opens on its first bar.
 */
export const useShownBar = (pattern: Pattern, playingStep: number | undefined): ShownBar => {
  const [picked, setPicked] = useState({ pattern: pattern.name, bar: 0 });
  const [isHeld, setHeld] = useState(false);
  const pickedBar = picked.pattern === pattern.name ? picked.bar : 0;
  const playingBar =
    playingStep === undefined ? undefined : Math.floor(playingStep / STEPS_PER_BAR);
  if (playingBar === undefined && isHeld) setHeld(false);
  if (playingBar !== undefined && !isHeld && playingBar !== pickedBar) {
    setPicked({ pattern: pattern.name, bar: playingBar });
  }
  const pick = (bar: number) => {
    setPicked({ pattern: pattern.name, bar });
    if (playingBar !== undefined) setHeld(true);
  };
  return { shown: Math.min(pickedBar, pattern.bars - 1), pick };
};

type BarPickerProps = {
  readonly bars: number;
  readonly bar: ShownBar;
};

/** Chips to pick the bar shown, for a pattern of more than one bar. */
export const BarPicker: FC<BarPickerProps> = ({ bars, bar }) =>
  bars > 1 ? (
    <ChoiceChips name="Bar" choices={barChoices(bars)} selected={bar.shown} onSelect={bar.pick} />
  ) : null;

const barChoices = (bars: number): Choice<number>[] =>
  Array.from({ length: bars }, (_, index) => ({ value: index, label: `Bar ${index + 1}` }));
