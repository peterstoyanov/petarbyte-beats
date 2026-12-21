import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { noteName } from '@/domain/music/notes';
import type { KeyboardLayout } from '@/domain/play/keyboard';
import type { ChartNote } from '@/domain/playAlong/chart';
import type { Judgement } from '@/domain/playAlong/game';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** How fast the notes fall, in points a second: a beat at most tempos is a finger's height. */
export const FALL_SPEED = 170;
/** A note is narrower than its key, so neighbours stay apart. */
const WIDTH_SHARE = 0.8;
/** The shortest a note is drawn, so a quick one is still a shape to aim for. */
const SHORTEST = 14;
/** A gap between two notes of one key that follow each other, so they read as two. */
const GAP = 3;
const RADIUS = 6;
/** A note's name is written on it where it is tall enough to hold it. */
const NAMED_HEIGHT = 26;
/** A name on a black key's narrow note shrinks to fit rather than break over two lines. */
const NAME_SMALLEST_SCALE = 0.6;
const MISSED_OPACITY = 0.22;
/** Light gathers at a note's lower edge, the edge that lands on the key, so the eye goes there. */
const LEADING_EDGE =
  'linear-gradient(180deg, rgba(255, 255, 255, 0) 35%, rgba(255, 255, 255, 0.38) 100%)';

type FallingNotesProps = {
  readonly notes: readonly ChartNote[];
  readonly judged: readonly (Judgement | undefined)[];
  readonly layout: KeyboardLayout;
  /** The music's time, which moves every note. */
  readonly songTime: SharedValue<number>;
  readonly color: string;
  /** Writes each note's name on it, for those still learning the keys. */
  readonly isNamed: boolean;
};

/**
 * The theme's notes falling to the keys, each over its own key and as long as it lasts, its lower
 * edge landing on the keys when it is to be played. A note played turns to light; a missed one
 * fades. Each note moves on the UI thread with the music's time, so none waits for React.
 */
export const FallingNotes: FC<FallingNotesProps> = memo(
  ({ notes, judged, layout, songTime, color, isNamed }) => {
    const placeOf = new Map(layout.keys.map((key) => [key.midi, key]));
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
        {notes.map((note) => {
          const key = placeOf.get(note.midi);
          if (key === undefined) return null;
          const width = key.width * WIDTH_SHARE;
          return (
            <FallingNote
              key={note.index}
              note={note}
              judgement={judged[note.index]}
              left={key.x + (key.width - width) / 2}
              width={width}
              songTime={songTime}
              color={color}
              isNamed={isNamed}
            />
          );
        })}
      </View>
    );
  },
);
FallingNotes.displayName = 'FallingNotes';

type FallingNoteProps = {
  readonly note: ChartNote;
  readonly judgement: Judgement | undefined;
  readonly left: number;
  readonly width: number;
  readonly songTime: SharedValue<number>;
  readonly color: string;
  readonly isNamed: boolean;
};

const FallingNote: FC<FallingNoteProps> = memo(
  ({ note, judgement, left, width, songTime, color, isNamed }) => {
    const styles = useStyles();
    const height = Math.max(SHORTEST, note.seconds * FALL_SPEED - GAP);
    const { start } = note;
    const fall = useAnimatedStyle(() => ({
      transform: [{ translateY: (songTime.value - start) * FALL_SPEED }],
    }));
    const isPlayed = judgement === 'perfect' || judgement === 'good';
    return (
      <Animated.View
        style={[
          styles.note,
          { left, width, height, backgroundColor: color },
          isPlayed && styles.played,
          judgement === 'miss' && styles.missed,
          fall,
        ]}
      >
        {isNamed && height >= NAMED_HEIGHT && (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={NAME_SMALLEST_SCALE}
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            style={styles.name}
          >
            {noteName(note.midi)}
          </Text>
        )}
      </Animated.View>
    );
  },
);
FallingNote.displayName = 'FallingNote';

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
});

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    note: {
      position: 'absolute',
      bottom: 0,
      borderRadius: RADIUS,
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: 3,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.18)',
      experimental_backgroundImage: LEADING_EDGE,
    },
    played: {
      backgroundColor: colors.loudStep,
      boxShadow: `0 0 14px ${colors.accent}`,
    },
    missed: {
      opacity: MISSED_OPACITY,
    },
    name: {
      ...typography.caption,
      color: colors.onSound,
    },
  }),
);
