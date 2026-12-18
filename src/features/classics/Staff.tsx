import { useFonts } from 'expo-font';
import { memo, useEffect, useRef, type FC } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import type { LaidOutNote, StaffLayout } from '@/domain/notation/staffLayout';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';

import bravura from '../../../assets/fonts/Bravura.otf';

/** The music font, by the name the staff draws its glyphs in. */
const MUSIC_FONT = 'Bravura';
/** The size of one staff space, in points: large enough to read a note at arm's length. */
const STAFF_SPACE = 9;
/** One em of the music font is four staff spaces. */
const FONT_SIZE = STAFF_SPACE * 4;
const LINE_WIDTH = 0.13;
const STEM_WIDTH = 0.12;
const LEDGER_WIDTH = 0.16;
const BEAM_WIDTH = 0.5;
const TIE_WIDTH = 0.16;
const DOT_RADIUS = 0.2;
/** The current note sits a third of the way across, so the notes to come are in view. */
const FOLLOW_SHARE = 1 / 3;

type StaffProps = {
  readonly layout: StaffLayout;
  /** The written notes to light up, as those the playhead is on or the one to play next. */
  readonly lit: ReadonlySet<number>;
  /** What screen readers say the staff holds. */
  readonly spoken: string;
};

/**
 * The theme on one long staff, in the Bravura music font, scrolling sideways across the screen. The lit notes are
 * drawn in the accent, and the staff follows them as they move. Until the font is loaded the staff
 * keeps its place empty, so no glyph flashes past in another font.
 */
export const Staff: FC<StaffProps> = memo(({ layout, lit, spoken }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const [isFontLoaded] = useFonts({ [MUSIC_FONT]: bravura });
  const scroll = useRef<ScrollViewInstance>(null);
  const { width: screenWidth } = useWindowDimensions();
  const height = (layout.bottom - layout.top) * STAFF_SPACE;
  const width = layout.width * STAFF_SPACE;

  const firstLit = layout.notes.find((note) => lit.has(note.index));
  const followX = firstLit === undefined ? undefined : firstLit.x * STAFF_SPACE;
  useEffect(() => {
    if (followX === undefined) return;
    scroll.current?.scrollTo({ x: Math.max(0, followX - screenWidth * FOLLOW_SHARE) });
  }, [followX, screenWidth]);

  const x = (at: number) => at * STAFF_SPACE;
  const y = (at: number) => (at - layout.top) * STAFF_SPACE;
  const ink = colors.label;
  const inkOf = (note: LaidOutNote) => (lit.has(note.index) ? colors.accent : ink);

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={spoken} style={styles.frame}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Svg width={width} height={height}>
          {[0, 1, 2, 3, 4].map((line) => (
            <Line
              key={line}
              x1={0}
              x2={width}
              y1={y(line)}
              y2={y(line)}
              stroke={colors.secondaryLabel}
              strokeWidth={x(LINE_WIDTH)}
            />
          ))}
          {layout.barLines.map((bar) => (
            <G key={bar.x}>
              <Line
                x1={x(bar.x)}
                x2={x(bar.x)}
                y1={y(0)}
                y2={y(4)}
                stroke={ink}
                strokeWidth={x(bar.isFinal ? BEAM_WIDTH : LINE_WIDTH)}
              />
              {bar.isFinal && (
                <Line
                  x1={x(bar.x - 0.6)}
                  x2={x(bar.x - 0.6)}
                  y1={y(0)}
                  y2={y(4)}
                  stroke={ink}
                  strokeWidth={x(LINE_WIDTH)}
                />
              )}
            </G>
          ))}
          {isFontLoaded && (
            <G>
              {[layout.clef, ...layout.keySignature, ...layout.timeSignature].map((glyph) => (
                <SvgText
                  key={`${glyph.x}-${glyph.y}`}
                  x={x(glyph.x)}
                  y={y(glyph.y)}
                  fill={ink}
                  fontFamily={MUSIC_FONT}
                  fontSize={FONT_SIZE}
                >
                  {glyph.glyph}
                </SvgText>
              ))}
              {layout.notes.map((note) => (
                <NoteGlyphs key={note.index} note={note} color={inkOf(note)} x={x} y={y} />
              ))}
            </G>
          )}
          {layout.beams.map((beam) => (
            <Line
              key={`${beam.x1}-${beam.y1}-${beam.x2}`}
              x1={x(beam.x1)}
              x2={x(beam.x2)}
              y1={y(beam.y1)}
              y2={y(beam.y2)}
              stroke={ink}
              strokeWidth={x(BEAM_WIDTH)}
            />
          ))}
          {layout.ties.map((tie) => {
            const bend = tie.isAbove ? -1 : 1;
            return (
              <Path
                key={`${tie.x1}-${tie.y}`}
                d={`M ${x(tie.x1)} ${y(tie.y)} Q ${x((tie.x1 + tie.x2) / 2)} ${y(tie.y + bend)} ${x(tie.x2)} ${y(tie.y)}`}
                fill="none"
                stroke={ink}
                strokeWidth={x(TIE_WIDTH)}
              />
            );
          })}
        </Svg>
      </ScrollView>
    </View>
  );
});
Staff.displayName = 'Staff';

type NoteGlyphsProps = {
  readonly note: LaidOutNote;
  readonly color: string;
  readonly x: (at: number) => number;
  readonly y: (at: number) => number;
};

/** A note's head, accidental, stem, flag, dots and ledger lines, in one color. */
const NoteGlyphs: FC<NoteGlyphsProps> = ({ note, color, x, y }) => (
  <G>
    {note.ledgerLines.map((ledger) => (
      <Line
        key={ledger.y1}
        x1={x(ledger.x1)}
        x2={x(ledger.x2)}
        y1={y(ledger.y1)}
        y2={y(ledger.y2)}
        stroke={color}
        strokeWidth={x(LEDGER_WIDTH)}
      />
    ))}
    {[note.head, note.accidental, note.flag].map(
      (glyph) =>
        glyph !== undefined && (
          <SvgText
            key={glyph.glyph}
            x={x(glyph.x)}
            y={y(glyph.y)}
            fill={color}
            fontFamily={MUSIC_FONT}
            fontSize={FONT_SIZE}
          >
            {glyph.glyph}
          </SvgText>
        ),
    )}
    {note.stem !== undefined && (
      <Line
        x1={x(note.stem.x1)}
        x2={x(note.stem.x2)}
        y1={y(note.stem.y1)}
        y2={y(note.stem.y2)}
        stroke={color}
        strokeWidth={x(STEM_WIDTH)}
      />
    )}
    {note.dots.map((dot) => (
      <Circle key={dot.x} cx={x(dot.x)} cy={y(dot.y)} r={x(DOT_RADIUS)} fill={color} />
    ))}
  </G>
);

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    // A band from edge to edge, as the staff scrolls on past both sides of the screen.
    frame: {
      backgroundColor: colors.row,
    },
    content: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
  }),
);
