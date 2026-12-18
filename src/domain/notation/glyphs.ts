/**
 * The music symbols the staff draws, as characters of the SMuFL standard that the Bravura font
 * follows. A glyph's size is set by the font: one em is four staff spaces, and a notehead's
 * baseline sits on the line or space it is drawn on.
 */
export const GLYPHS = {
  trebleClef: '',
  bassClef: '',
  bassClefOctaveDown: '',
  timeSignatureDigits: ['', '', '', '', '', '', '', '', '', ''],
  noteheadWhole: '',
  noteheadHalf: '',
  noteheadBlack: '',
  doubleFlat: '',
  flat: '',
  natural: '',
  sharp: '',
  doubleSharp: '',
  restWhole: '',
  restHalf: '',
  restQuarter: '',
  rest8th: '',
  rest16th: '',
  rest32nd: '',
  flag8thUp: '',
  flag8thDown: '',
  flag16thUp: '',
  flag16thDown: '',
  flag32ndUp: '',
  flag32ndDown: '',
} as const;
