import { keySignatureAlter, signatureLetters } from '@/domain/classics/keySignature';
import {
  barTicks,
  LETTERS,
  TICKS_PER_QUARTER,
  type Alter,
  type MelodyNote,
  type Pitch,
} from '@/domain/classics/melody';
import type { KeySignature } from '@/domain/classics/themes';

import { GLYPHS } from './glyphs';

/**
 * Where everything on one long staff goes, in staff spaces: x from the left edge, y down from the
 * top line, so the five lines lie at y 0 to 4. The view scales it to the screen.
 */
export type StaffLayout = {
  readonly width: number;
  /** The highest and lowest y anything reaches, so the view leaves room for it. */
  readonly top: number;
  readonly bottom: number;
  readonly clef: PlacedGlyph;
  readonly keySignature: readonly PlacedGlyph[];
  readonly timeSignature: readonly PlacedGlyph[];
  readonly notes: readonly LaidOutNote[];
  readonly beams: readonly Beam[];
  readonly ties: readonly Tie[];
  readonly barLines: readonly BarLine[];
};

export type PlacedGlyph = {
  readonly glyph: string;
  readonly x: number;
  readonly y: number;
};

/** A note or rest of the melody, by its place in it, and the symbols that draw it. */
export type LaidOutNote = {
  readonly index: number;
  /** The left edge of its head, where a playhead lines up with it. */
  readonly x: number;
  readonly head: PlacedGlyph;
  readonly accidental?: PlacedGlyph;
  readonly flag?: PlacedGlyph;
  readonly stem?: Line;
  readonly dots: readonly Point[];
  readonly ledgerLines: readonly Line[];
};

export type Point = { readonly x: number; readonly y: number };

export type Line = {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
};

export type Beam = Line;

/** An arc from one notehead to the next, above or below them. */
export type Tie = {
  readonly x1: number;
  readonly x2: number;
  readonly y: number;
  readonly isAbove: boolean;
};

export type BarLine = {
  readonly x: number;
  /** The last bar line is a thin and a thick one, as at the end of a piece. */
  readonly isFinal: boolean;
};

export type Clef = 'treble' | 'bass';

type StaffSpec = {
  readonly melody: readonly MelodyNote[];
  readonly time: readonly [number, number];
  readonly key: KeySignature;
  readonly pickupTicks: number;
};

/** The diatonic step of the middle line of each clef: B4 in the treble, D3 in the bass. */
const MIDDLE_LINE = { treble: 4 * 7 + 6, bass: 3 * 7 + 1 } as const;
/** Where the key signature's sharps and flats sit, as diatonic steps on the treble staff. */
const SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34] as const;
const FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31] as const;
/** On the bass staff each sharp or flat of the signature sits one line or space lower. */
const BASS_SIGNATURE_DROP = 1;
/** A theme that sits this low is written an octave higher, as double bass parts are. */
const OCTAVE_DOWN_BELOW = 40;
const MIDDLE_C = 60;

const SPACING = {
  clefWidth: 3.2,
  signatureGlyph: 1,
  timeSignature: 2.6,
  /** The room a quarter note takes; longer notes take more, shorter less, but never too little. */
  quarter: 3,
  shortest: 1.7,
  accidental: 1.3,
  dot: 0.7,
  barLine: 1.4,
  end: 1,
} as const;
const HEAD_WIDTH = 1.18;
const STEM_LENGTH = 3.5;
const SHORTEST_STEM = 2.5;
const BEAM_SPACING = 0.75;
/** A beam rises or falls by at most this much from end to end. */
const STEEPEST_BEAM = 1;
const LEDGER_OVERHANG = 0.4;
const STAFF_BOTTOM = 4;
const MIDDLE = 2;

/** The clef that keeps the theme on the staff with the fewest ledger lines. */
export const clefFor = (melody: readonly MelodyNote[]): Clef => {
  const midis = melody.flatMap((note) => (note.pitch === undefined ? [] : [note.pitch.midi]));
  if (midis.length === 0) return 'treble';
  const average = midis.reduce((sum, midi) => sum + midi, 0) / midis.length;
  return average < MIDDLE_C - 3 ? 'bass' : 'treble';
};

/**
 * Lays the melody out on one staff: clef, key and time signature, then every note with its
 * accidental, stem, flag or beam, dots and ledger lines, and a bar line after each bar.
 */
export const layOutStaff = ({ melody, time, key, pickupTicks }: StaffSpec): StaffLayout => {
  const clef = clefFor(melody);
  const midis = melody.flatMap((note) => (note.pitch === undefined ? [] : [note.pitch.midi]));
  const isOctaveDown = clef === 'bass' && Math.min(...midis) < OCTAVE_DOWN_BELOW;
  const yOf = (pitch: Pitch): number => {
    const step = (pitch.octave + (isOctaveDown ? 1 : 0)) * 7 + LETTERS.indexOf(pitch.letter);
    return MIDDLE - (step - MIDDLE_LINE[clef]) / 2;
  };

  const clefGlyph: PlacedGlyph = {
    glyph:
      clef === 'treble'
        ? GLYPHS.trebleClef
        : isOctaveDown
          ? GLYPHS.bassClefOctaveDown
          : GLYPHS.bassClef,
    x: 0.4,
    // The treble clef curls around the G line, the bass clef sits on the F line.
    y: clef === 'treble' ? 3 : 1,
  };
  const keySignature = keySignatureGlyphs(key, clef, SPACING.clefWidth);
  const timeX = SPACING.clefWidth + keySignature.length * SPACING.signatureGlyph + 0.6;
  const timeSignature = timeSignatureGlyphs(time, timeX);

  const bar = barTicks(time);
  const placed = placeNotes({
    melody,
    key,
    bar,
    pickupTicks,
    startX: timeX + SPACING.timeSignature,
    yOf,
  });
  const groups = beamGroups(melody, time, pickupTicks);
  const { notes, beams } = drawStemsAndBeams(placed.notes, groups);
  const ties = tiesOf(melody, notes);
  const width = (placed.barLines.at(-1)?.x ?? placed.endX) + SPACING.end;
  const ys = notes.flatMap((note) => [
    note.head.y,
    note.stem?.y1 ?? note.head.y,
    note.stem?.y2 ?? note.head.y,
  ]);
  return {
    width,
    top: Math.min(-1, ...ys) - 1,
    bottom: Math.max(STAFF_BOTTOM + 1, ...ys) + 1,
    clef: clefGlyph,
    keySignature,
    timeSignature,
    notes,
    beams,
    ties,
    barLines: placed.barLines,
  };
};

const keySignatureGlyphs = (key: KeySignature, clef: Clef, startX: number): PlacedGlyph[] => {
  const steps = key.fifths >= 0 ? SHARP_STEPS : FLAT_STEPS;
  const glyph = key.fifths >= 0 ? GLYPHS.sharp : GLYPHS.flat;
  return signatureLetters(key).map((_, index) => ({
    glyph,
    x: startX + index * SPACING.signatureGlyph,
    y:
      MIDDLE -
      ((steps[index] ?? MIDDLE_LINE.treble) - MIDDLE_LINE.treble) / 2 +
      (clef === 'bass' ? BASS_SIGNATURE_DROP : 0),
  }));
};

const timeSignatureGlyphs = (
  [beats, unit]: readonly [number, number],
  x: number,
): PlacedGlyph[] => [...digitGlyphs(beats, x, 1), ...digitGlyphs(unit, x, 3)];

/** A number as time-signature digits, centred on a line of the staff. */
const digitGlyphs = (value: number, x: number, y: number): PlacedGlyph[] => {
  const digits = String(value).split('');
  const digitWidth = 1.8;
  const left = x - ((digits.length - 1) * digitWidth) / 2;
  return digits.map((digit, index) => ({
    glyph: GLYPHS.timeSignatureDigits[Number(digit)] ?? '',
    x: left + index * digitWidth,
    y,
  }));
};

type PlaceSpec = {
  readonly melody: readonly MelodyNote[];
  readonly key: KeySignature;
  readonly bar: number;
  readonly pickupTicks: number;
  readonly startX: number;
  readonly yOf: (pitch: Pitch) => number;
};

/** A note with its head, accidental, dots and ledger lines placed, before stems and beams. */
type PlacedNote = Omit<LaidOutNote, 'stem' | 'flag'> & { readonly note: MelodyNote };

const placeNotes = ({ melody, key, bar, pickupTicks, startX, yOf }: PlaceSpec) => {
  const notes: PlacedNote[] = [];
  const barLines: BarLine[] = [];
  /** The accidental each letter and octave has in the bar so far, after the key signature. */
  let inBar = new Map<string, Alter>();
  let x = startX;
  melody.forEach((note, index) => {
    const { pitch } = note;
    const accidental =
      pitch === undefined ? undefined : accidentalOf(pitch, key, inBar, melody[index - 1]);
    if (pitch !== undefined) inBar.set(`${pitch.letter}${pitch.octave}`, pitch.alter);
    if (accidental !== undefined) x += SPACING.accidental;
    const y = pitch === undefined ? restY(note) : yOf(pitch);
    notes.push({
      note,
      index,
      x,
      head: { glyph: pitch === undefined ? restGlyph(note) : headGlyph(note), x, y },
      ...(accidental === undefined
        ? {}
        : { accidental: { glyph: accidental, x: x - SPACING.accidental + 0.1, y } }),
      dots: Array.from({ length: note.dots }, (_, dot) => ({
        x: x + HEAD_WIDTH + 0.45 + dot * 0.55,
        // A dot on a line moves up into the space above it.
        y: Number.isInteger(y) ? y - 0.5 : y,
      })),
      ledgerLines: pitch === undefined ? [] : ledgerLinesAt(x, y),
    });
    x += noteWidth(note);

    const end = note.start + note.ticks;
    const isLast = index === melody.length - 1;
    if (isLast || (end > pickupTicks && (end - pickupTicks) % bar === 0) || end === pickupTicks) {
      x += isLast ? 0.2 : 0;
      barLines.push({ x, isFinal: isLast });
      x += SPACING.barLine;
      inBar = new Map();
    }
  });
  return { notes, barLines, endX: x };
};

/**
 * The accidental to write before a note: one where the key and the bar so far would give the
 * letter another accidental. A note tied over from the one before never repeats it.
 */
const accidentalOf = (
  pitch: Pitch,
  key: KeySignature,
  inBar: ReadonlyMap<string, Alter>,
  before: MelodyNote | undefined,
): string | undefined => {
  if (before?.isTied === true) return undefined;
  const current =
    inBar.get(`${pitch.letter}${pitch.octave}`) ?? keySignatureAlter(key, pitch.letter);
  return pitch.alter === current ? undefined : ACCIDENTAL_GLYPHS[pitch.alter];
};

const ACCIDENTAL_GLYPHS = {
  [-2]: GLYPHS.doubleFlat,
  [-1]: GLYPHS.flat,
  0: GLYPHS.natural,
  1: GLYPHS.sharp,
  2: GLYPHS.doubleSharp,
} as const satisfies Record<Alter, string>;

const noteWidth = (note: MelodyNote): number =>
  Math.max(SPACING.shortest, SPACING.quarter * Math.sqrt(note.ticks / TICKS_PER_QUARTER)) +
  note.dots * SPACING.dot;

const headGlyph = (note: MelodyNote): string => {
  if (note.value === 1) return GLYPHS.noteheadWhole;
  if (note.value === 2) return GLYPHS.noteheadHalf;
  return GLYPHS.noteheadBlack;
};

const REST_GLYPHS = {
  1: GLYPHS.restWhole,
  2: GLYPHS.restHalf,
  4: GLYPHS.restQuarter,
  8: GLYPHS.rest8th,
  16: GLYPHS.rest16th,
  32: GLYPHS.rest32nd,
} as const;

const restGlyph = (note: MelodyNote): string => REST_GLYPHS[note.value];

/** A whole rest hangs from the second line; every other rest sits on the middle one. */
const restY = (note: MelodyNote): number => (note.value === 1 ? 1 : MIDDLE);

const ledgerLinesAt = (x: number, y: number): Line[] => {
  const lines: Line[] = [];
  const line = (at: number) => ({
    x1: x - LEDGER_OVERHANG,
    x2: x + HEAD_WIDTH + LEDGER_OVERHANG,
    y1: at,
    y2: at,
  });
  for (let at = -1; at >= y; at--) lines.push(line(at));
  for (let at = STAFF_BOTTOM + 1; at <= y; at++) lines.push(line(at));
  return lines;
};

/**
 * The runs of eighths and shorter that share a beam: notes in one beat, or in one dotted beat in
 * six-eight and its like. A rest or a longer note ends a run.
 */
export const beamGroups = (
  melody: readonly MelodyNote[],
  [beats, unit]: readonly [number, number],
  pickupTicks: number,
): number[][] => {
  const isCompound = unit === 8 && beats % 3 === 0;
  const beat = isCompound ? TICKS_PER_QUARTER * 1.5 : TICKS_PER_QUARTER;
  const groups: number[][] = [];
  let run: number[] = [];
  let runBeat: number | undefined;
  const close = () => {
    if (run.length > 1) groups.push(run);
    run = [];
    runBeat = undefined;
  };
  melody.forEach((note, index) => {
    const isBeamable = note.pitch !== undefined && note.value >= 8;
    const beatOfNote = Math.floor((note.start - pickupTicks + beat * 64) / beat);
    if (!isBeamable || beatOfNote !== runBeat) close();
    if (!isBeamable) return;
    run.push(index);
    runBeat = beatOfNote;
  });
  close();
  return groups;
};

const BEAMS_OF_VALUE = { 1: 0, 2: 0, 4: 0, 8: 1, 16: 2, 32: 3 } as const;

const FLAGS = {
  8: { up: GLYPHS.flag8thUp, down: GLYPHS.flag8thDown },
  16: { up: GLYPHS.flag16thUp, down: GLYPHS.flag16thDown },
  32: { up: GLYPHS.flag32ndUp, down: GLYPHS.flag32ndDown },
} as const;

const drawStemsAndBeams = (
  placed: readonly PlacedNote[],
  groups: readonly number[][],
): { notes: LaidOutNote[]; beams: Beam[] } => {
  const notes: LaidOutNote[] = placed.map((note) => ({ ...note, ...singleStem(note) }));
  const beams: Beam[] = [];
  for (const group of groups) {
    const members = group.flatMap((index) => {
      const note = placed[index];
      return note === undefined ? [] : [note];
    });
    const first = members[0];
    const last = members.at(-1);
    if (first === undefined || last === undefined) continue;
    const average = members.reduce((sum, note) => sum + note.head.y, 0) / members.length;
    const isUp = average > MIDDLE;
    const stemX = (note: PlacedNote) => (isUp ? note.x + HEAD_WIDTH - 0.06 : note.x + 0.06);
    const span = stemX(last) - stemX(first);
    const rise = Math.max(-STEEPEST_BEAM, Math.min(STEEPEST_BEAM, last.head.y - first.head.y));
    const slope = span === 0 ? 0 : rise / span;
    const offsets = members.map((note) => note.head.y - slope * (stemX(note) - stemX(first)));
    const beamStart = isUp
      ? Math.min(...offsets) - STEM_LENGTH
      : Math.max(...offsets) + STEM_LENGTH;
    const beamY = (x: number) => beamStart + slope * (x - stemX(first));
    for (const note of members) {
      notes[note.index] = {
        ...note,
        stem: { x1: stemX(note), x2: stemX(note), y1: note.head.y, y2: beamY(stemX(note)) },
      };
    }
    const direction = isUp ? 1 : -1;
    beams.push(beamLine(stemX(first), stemX(last), beamY, 0));
    // Each further beam joins neighbours that both need it, or stubs out from a lone one.
    for (let level = 1; level < 3; level++) {
      const offset = level * BEAM_SPACING * direction;
      members.forEach((note, position) => {
        if (BEAMS_OF_VALUE[note.note.value] <= level) return;
        const next = members[position + 1];
        const previous = members[position - 1];
        if (next !== undefined && BEAMS_OF_VALUE[next.note.value] > level) {
          beams.push(beamLine(stemX(note), stemX(next), beamY, offset));
        } else if (previous === undefined || BEAMS_OF_VALUE[previous.note.value] <= level) {
          const stub = next === undefined ? -1 : 1;
          beams.push(beamLine(stemX(note), stemX(note) + stub, beamY, offset));
        }
      });
    }
  }
  return { notes, beams };
};

const beamLine = (x1: number, x2: number, beamY: (x: number) => number, offset: number): Beam => ({
  x1,
  x2,
  y1: beamY(x1) + offset,
  y2: beamY(x2) + offset,
});

/** The stem and flag of a note not in a beam: up below the middle line, down from it and above. */
const singleStem = (note: PlacedNote): Pick<LaidOutNote, 'stem' | 'flag'> => {
  if (note.note.pitch === undefined || note.note.value === 1) return {};
  const isUp = note.head.y > MIDDLE;
  const x = isUp ? note.x + HEAD_WIDTH - 0.06 : note.x + 0.06;
  // A stem reaches at least the middle line, so a note far off the staff does not look stubby.
  const length = Math.max(STEM_LENGTH, Math.abs(note.head.y - MIDDLE), SHORTEST_STEM);
  const end = isUp ? note.head.y - length : note.head.y + length;
  const stem = { x1: x, x2: x, y1: note.head.y, y2: end };
  const { value } = note.note;
  if (value !== 8 && value !== 16 && value !== 32) return { stem };
  return { stem, flag: { glyph: isUp ? FLAGS[value].up : FLAGS[value].down, x, y: end } };
};

/** An arc for each tie, on the side away from the stem. */
const tiesOf = (melody: readonly MelodyNote[], notes: readonly LaidOutNote[]): Tie[] =>
  melody.flatMap((note, index) => {
    const from = notes[index];
    const to = notes[index + 1];
    if (!note.isTied || from === undefined || to === undefined) return [];
    const isAbove = (from.stem?.y2 ?? from.head.y + 1) > from.head.y;
    const y = from.head.y + (isAbove ? -0.6 : 0.6);
    return [{ x1: from.x + HEAD_WIDTH * 0.8, x2: to.x + HEAD_WIDTH * 0.2, y, isAbove }];
  });
