import { memo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import type { NoteRange } from '@/domain/editing/noteDrag';
import { isInKey } from '@/domain/music/chords';
import { pitchClassOf } from '@/domain/music/notes';
import type { Key } from '@/domain/music/scales';
import { STEPS_PER_BAR, STEPS_PER_BEAT, type Steps } from '@/domain/song/limits';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { isBlackKey, pitchesFromTop, ROLL_ROW_HEIGHT } from './rollLayout';

/** How strongly rows are tinted, as in the web studio: notes of the key, and the key's root. */
const IN_KEY_TINT = 0.06;
const ROOT_TINT = 0.1;
/** How strong the lines are at each bar and each beat, as in the web studio. */
const BAR_LINE_OPACITY = 0.6;
const BEAT_LINE_OPACITY = 0.25;
const LINE_WIDTH = 1;

type RollGridProps = {
  readonly range: NoteRange;
  readonly steps: Steps;
  readonly stepWidth: number;
  readonly songKey: Key | undefined;
};

/**
 * The roll's background: a row per pitch, darker for black keys and tinted for the notes of the
 * song's key and more for its root, a line under every C, and lines at every beat and bar.
 */
export const RollGrid: FC<RollGridProps> = memo(({ range, steps, stepWidth, songKey }) => {
  const styles = useStyles();
  const width = steps * stepWidth;
  const beats = Array.from({ length: steps / STEPS_PER_BEAT + 1 }, (_, beat) => beat);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width }]}>
      {pitchesFromTop(range).map((midi) => {
        const tint = rowTint(midi, songKey);
        return (
          <View key={midi} style={[styles.row, isBlackKey(midi) ? styles.black : styles.white]}>
            {tint > 0 && <View style={[StyleSheet.absoluteFill, styles.tint, { opacity: tint }]} />}
            {pitchClassOf(midi) === 0 && <View style={styles.octaveLine} />}
          </View>
        );
      })}
      {beats.map((beat) => {
        const step = beat * STEPS_PER_BEAT;
        const isBar = step % STEPS_PER_BAR === 0;
        return (
          <View
            key={beat}
            style={[
              styles.beatLine,
              { left: step * stepWidth, opacity: isBar ? BAR_LINE_OPACITY : BEAT_LINE_OPACITY },
            ]}
          />
        );
      })}
    </View>
  );
});
RollGrid.displayName = 'RollGrid';

/**
 * How much a row is tinted: the notes of the key a little, unless every note is (chromatic), and
 * the key's root a little more on top, as the web studio layers them. None without a key.
 */
const rowTint = (midi: number, songKey: Key | undefined): number => {
  if (songKey === undefined) return 0;
  const inKey = songKey.scale !== 'chromatic' && isInKey(midi, songKey) ? IN_KEY_TINT : 0;
  const root = pitchClassOf(midi - songKey.root) === 0 ? ROOT_TINT : 0;
  return inKey + root;
};

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    row: {
      height: ROLL_ROW_HEIGHT,
    },
    white: {
      backgroundColor: colors.rollWhiteRow,
    },
    black: {
      backgroundColor: colors.rollBlackRow,
    },
    tint: {
      backgroundColor: colors.accent,
    },
    octaveLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    beatLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: LINE_WIDTH,
      backgroundColor: colors.separator,
    },
  }),
);
