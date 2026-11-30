import { useCallback, useEffect, useRef } from 'react';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';

import type { NoteRange } from '@/domain/editing/noteDrag';
import type { Note } from '@/domain/song/types';

import { ROLL_ROW_HEIGHT, rowTop } from './rollLayout';

/** Where an empty roll centres, as in the web studio: around D2 for a bass, E4 otherwise. */
const EMPTY_CENTRE = { bass: 38, other: 64 } as const;

type CentreSpec = {
  readonly notes: readonly Note[];
  readonly range: NoteRange;
  readonly isBass: boolean;
  /** How tall the roll's view is, in points. */
  readonly viewHeight: number;
};

/**
 * How far down to scroll the roll so its notes sit in the middle of the view, kept between the top
 * and the bottom of the roll so the view is never past its rows.
 */
export const centreOffset = ({ notes, range, isBass, viewHeight }: CentreSpec): number => {
  const rollHeight = (range.highest - range.lowest + 1) * ROLL_ROW_HEIGHT;
  const middle = middlePitch(notes, isBass);
  const centred = rowTop(middle, range) + ROLL_ROW_HEIGHT / 2 - viewHeight / 2;
  return Math.max(0, Math.min(rollHeight - viewHeight, centred));
};

type CenterRollSpec = Omit<CentreSpec, 'viewHeight'> & {
  /** Which channel's roll this is; a new one centres again. */
  readonly channelId: string;
};

/**
 * Scrolls the roll up or down so the channel's notes sit in the middle of the view when it opens,
 * as the web studio does, and again when another channel is shown.
 */
export const useCenterRoll = ({ channelId, notes, range, isBass }: CenterRollSpec) => {
  const scrollerRef = useRef<ScrollViewInstance>(null);
  const viewHeight = useRef(0);
  const latest = useRef({ notes, range, isBass });
  const centredFor = useRef<string | undefined>(undefined);

  const centre = useCallback(() => {
    if (viewHeight.current === 0) return;
    const y = centreOffset({ ...latest.current, viewHeight: viewHeight.current });
    scrollerRef.current?.scrollTo({ y, animated: false });
  }, []);

  useEffect(() => {
    latest.current = { notes, range, isBass };
    if (centredFor.current === channelId) return;
    centredFor.current = channelId;
    centre();
  }, [channelId, notes, range, isBass, centre]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const isFirstLayout = viewHeight.current === 0;
      viewHeight.current = event.nativeEvent.layout.height;
      if (isFirstLayout) centre();
    },
    [centre],
  );

  return { scrollerRef, onLayout };
};

/** The pitch halfway between the channel's lowest and highest notes, to the nearest semitone. */
const middlePitch = (notes: readonly Note[], isBass: boolean): number => {
  if (notes.length === 0) return isBass ? EMPTY_CENTRE.bass : EMPTY_CENTRE.other;
  const pitches = notes.map((note) => note.midi);
  return Math.round((Math.min(...pitches) + Math.max(...pitches)) / 2);
};
