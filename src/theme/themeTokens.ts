import type { ThemeId } from '@/domain/look/themeIds';

/** How a theme draws its buttons, as the web's: dashed outlines, plain, bevelled or with a hard shadow. */
export type ButtonLook = 'dashed' | 'solid' | 'bevel' | 'hard';

/**
 * A theme of the web studio, under the names of its tokens in studio/theme.css (Modern is the
 * web's own default look, from the beats page). The app reads the same tokens, so it and the web
 * look like one product in any theme.
 */
export type ThemeTokens = {
  readonly id: ThemeId;
  readonly name: string;
  readonly note: string;
  readonly isLight: boolean;
  /** Share Tech Mono, or the system's own font for the themes the web sets in Inter or Tahoma. */
  readonly font: 'mono' | 'system';
  readonly buttonLook: ButtonLook;
  /** The web's --r and --r2: the corners of buttons and of panels. */
  readonly radius: { readonly button: number; readonly panel: number };
  /** The glow of lit things, the web's --glow, if the theme has one. */
  readonly glow: string | undefined;
  /** Whether the screen is an old monitor's: scanlines, a dark rim and a faint flicker. */
  readonly isCrt: boolean;
  /** A sky behind everything, for the themes the web paints one. */
  readonly backdrop: string | undefined;
  readonly bg: string;
  readonly bg2: string;
  readonly panel: string;
  readonly panel2: string;
  readonly raise: string;
  readonly line: string;
  readonly line2: string;
  readonly text: string;
  readonly muted: string;
  readonly dim: string;
  readonly a1: string;
  readonly a2: string;
  readonly a3: string;
  readonly ink: string;
  readonly bad: string;
  readonly top: string;
  readonly btn: string;
  readonly cell: string;
  readonly cell2: string;
  readonly lcdBg: string;
  readonly lcdFg: string;
  readonly knobTrack: string;
  readonly codeBg: string;
  readonly codeText: string;
  readonly hDrums: string;
  readonly hKeys: string;
  readonly hSynths: string;
  readonly hBass: string;
  readonly rollA: string;
  readonly rollB: string;
  readonly keyW: string;
  readonly keyB: string;
  readonly noteText: string;
  readonly hlKw: string;
  readonly hlStr: string;
  readonly hlNum: string;
  readonly hlCom: string;
  readonly hlFn: string;
  readonly hlType: string;
};

const OS: ThemeTokens = {
  id: 'os',
  name: 'PetarByte OS',
  note: 'Green phosphor, like the computer on the desk',
  isLight: false,
  font: 'mono',
  buttonLook: 'dashed',
  radius: { button: 3, panel: 4 },
  glow: 'rgba(98, 255, 168, 0.45)',
  isCrt: true,
  backdrop: undefined,
  bg: '#020a06',
  bg2: '#04110b',
  panel: '#030e09',
  panel2: '#062016',
  raise: '#0a2a1c',
  line: 'rgba(98, 255, 168, 0.13)',
  line2: 'rgba(98, 255, 168, 0.32)',
  text: '#c6ffe0',
  muted: '#56c993',
  dim: '#2f7d57',
  a1: '#62ffa8',
  a2: '#ffc857',
  a3: '#7ee0ff',
  ink: '#021008',
  bad: '#ff7a7a',
  top: '#03100a',
  btn: '#05170e',
  cell: '#06190f',
  cell2: '#0a2417',
  lcdBg: '#010603',
  lcdFg: '#62ffa8',
  knobTrack: '#0d2a1b',
  codeBg: '#020a06',
  codeText: '#b8ffd9',
  hDrums: '#ffc857',
  hKeys: '#62ffa8',
  hSynths: '#7ee0ff',
  hBass: '#c8ff6a',
  rollA: '#04130c',
  rollB: '#020a06',
  keyW: '#b8ffd9',
  keyB: '#03140c',
  noteText: '#021008',
  hlKw: '#62ffa8',
  hlStr: '#ffc857',
  hlNum: '#7ee0ff',
  hlCom: '#2f7d57',
  hlFn: '#eafff3',
  hlType: '#9dffcf',
};

const AMBER: ThemeTokens = {
  id: 'amber',
  name: 'Amber',
  note: 'An amber monitor from 1984',
  isLight: false,
  font: 'mono',
  buttonLook: 'dashed',
  radius: { button: 3, panel: 4 },
  glow: 'rgba(255, 176, 0, 0.45)',
  isCrt: true,
  backdrop: undefined,
  bg: '#0b0600',
  bg2: '#120a00',
  panel: '#0e0800',
  panel2: '#1c1100',
  raise: '#2a1a00',
  line: 'rgba(255, 176, 0, 0.14)',
  line2: 'rgba(255, 176, 0, 0.34)',
  text: '#ffd88f',
  muted: '#cc8f1f',
  dim: '#7d5612',
  a1: '#ffb000',
  a2: '#ff6a3d',
  a3: '#ffe3a3',
  ink: '#140b00',
  bad: '#ff6a3d',
  top: '#0f0800',
  btn: '#170e00',
  cell: '#1a1000',
  cell2: '#251700',
  lcdBg: '#070400',
  lcdFg: '#ffb000',
  knobTrack: '#2e1d02',
  codeBg: '#0b0600',
  codeText: '#ffd88f',
  hDrums: '#ff6a3d',
  hKeys: '#ffb000',
  hSynths: '#ffe3a3',
  hBass: '#ffd060',
  rollA: '#120a00',
  rollB: '#0b0600',
  keyW: '#ffd88f',
  keyB: '#140b00',
  noteText: '#140b00',
  hlKw: '#ffb000',
  hlStr: '#ffe3a3',
  hlNum: '#ff8a3d',
  hlCom: '#7d5612',
  hlFn: '#fff1d0',
  hlType: '#ffc94d',
};

const DOS: ThemeTokens = {
  id: 'dos',
  name: 'DOS IDE',
  note: 'Blue screen, yellow keywords, menus in grey',
  isLight: false,
  font: 'mono',
  buttonLook: 'hard',
  radius: { button: 0, panel: 0 },
  glow: undefined,
  isCrt: false,
  backdrop: undefined,
  bg: '#0000aa',
  bg2: '#0000aa',
  panel: '#0000aa',
  panel2: '#0000c4',
  raise: '#2a2ae0',
  line: 'rgba(85, 255, 255, 0.4)',
  line2: '#55ffff',
  text: '#ffffff',
  muted: '#c8c8c8',
  dim: '#8f8fff',
  a1: '#ffff55',
  a2: '#55ffff',
  a3: '#55ff55',
  ink: '#000000',
  bad: '#ff5555',
  top: '#aaaaaa',
  btn: '#0000aa',
  cell: '#00008a',
  cell2: '#000070',
  lcdBg: '#000000',
  lcdFg: '#55ffff',
  knobTrack: '#000070',
  codeBg: '#0000aa',
  codeText: '#ffff55',
  hDrums: '#ff55ff',
  hKeys: '#55ffff',
  hSynths: '#ffff55',
  hBass: '#55ff55',
  rollA: '#0000aa',
  rollB: '#000088',
  keyW: '#aaaaaa',
  keyB: '#000000',
  noteText: '#000000',
  hlKw: '#ffffff',
  hlStr: '#55ffff',
  hlNum: '#55ff55',
  hlCom: '#aaaaaa',
  hlFn: '#ffffff',
  hlType: '#ff55ff',
};

const BEIGE: ThemeTokens = {
  id: 'beige',
  name: 'Beige 95',
  note: 'Grey bevels, a navy title bar, a teal desk',
  isLight: true,
  font: 'system',
  buttonLook: 'bevel',
  radius: { button: 0, panel: 0 },
  glow: undefined,
  isCrt: false,
  backdrop: undefined,
  // The web's teal desk sits behind its grey windows; the app's screens are those windows.
  bg: '#c0c0c0',
  bg2: '#c0c0c0',
  panel: '#c0c0c0',
  panel2: '#d4d0c8',
  raise: '#dfdfdf',
  line: '#808080',
  line2: '#808080',
  text: '#000000',
  muted: '#3a3a3a',
  dim: '#6a6a6a',
  a1: '#000080',
  a2: '#c4291c',
  a3: '#008080',
  ink: '#ffffff',
  bad: '#c4291c',
  top: '#c0c0c0',
  btn: '#c0c0c0',
  cell: '#ffffff',
  cell2: '#e8e8e8',
  lcdBg: '#9db08a',
  lcdFg: '#1c2a12',
  knobTrack: '#808080',
  codeBg: '#ffffff',
  codeText: '#000000',
  hDrums: '#c4291c',
  hKeys: '#000080',
  hSynths: '#800080',
  hBass: '#008080',
  rollA: '#ffffff',
  rollB: '#e4e4e4',
  keyW: '#ffffff',
  keyB: '#000000',
  noteText: '#ffffff',
  hlKw: '#0000ff',
  hlStr: '#a31515',
  hlNum: '#098658',
  hlCom: '#008000',
  hlFn: '#795e26',
  hlType: '#267f99',
};

const SYNTH: ThemeTokens = {
  id: 'synth',
  name: 'Synthwave',
  note: 'Neon, a sunset and a grid to the horizon',
  isLight: false,
  font: 'system',
  buttonLook: 'solid',
  radius: { button: 10, panel: 12 },
  glow: 'rgba(255, 43, 214, 0.55)',
  isCrt: false,
  backdrop:
    'linear-gradient(180deg, #0d0221 0%, #1d0a3f 38%, #4a1260 60%, #120225 60.2%, #0d0221 100%)',
  bg: '#0d0221',
  bg2: 'rgba(20, 4, 48, 0.88)',
  panel: 'rgba(20, 4, 48, 0.72)',
  panel2: '#2a0a52',
  raise: '#3a1170',
  line: 'rgba(255, 43, 214, 0.22)',
  line2: 'rgba(0, 240, 255, 0.45)',
  text: '#ffe9ff',
  muted: '#d1a6ff',
  dim: '#9a72d4',
  a1: '#ff2bd6',
  a2: '#00f0ff',
  a3: '#ffd319',
  ink: '#12002a',
  bad: '#fe4450',
  top: 'rgba(13, 2, 33, 0.8)',
  btn: 'rgba(42, 10, 82, 0.75)',
  cell: 'rgba(58, 17, 112, 0.55)',
  cell2: 'rgba(80, 24, 140, 0.55)',
  lcdBg: '#0a0018',
  lcdFg: '#00f0ff',
  knobTrack: '#3a1170',
  codeBg: 'rgba(13, 2, 33, 0.84)',
  codeText: '#f6e8ff',
  hDrums: '#ffd319',
  hKeys: '#00f0ff',
  hSynths: '#ff2bd6',
  hBass: '#72f1b8',
  rollA: '#1a063a',
  rollB: '#12032b',
  keyW: '#ffe9ff',
  keyB: '#12002a',
  noteText: '#12002a',
  hlKw: '#ff2bd6',
  hlStr: '#ffd319',
  hlNum: '#00f0ff',
  hlCom: '#8e64c8',
  hlFn: '#72f1b8',
  hlType: '#fe4450',
};

const COAST: ThemeTokens = {
  id: 'coast',
  name: 'Neon Coast',
  note: 'A sunset over the ocean, palms and pink neon',
  isLight: false,
  font: 'system',
  buttonLook: 'solid',
  radius: { button: 10, panel: 12 },
  glow: 'rgba(255, 94, 168, 0.55)',
  isCrt: false,
  backdrop:
    'linear-gradient(180deg, #1a0b3a 0%, #4b1468 26%, #b8326e 46%, #ff7a4f 58%, #ffb35c 62%, #0e4a63 62.2%, #0a2f47 78%, #081a2c 100%)',
  bg: '#1a0b2e',
  bg2: 'rgba(30, 10, 46, 0.86)',
  panel: 'rgba(30, 10, 46, 0.7)',
  panel2: '#3a1450',
  raise: '#4c1c62',
  line: 'rgba(255, 94, 168, 0.24)',
  line2: 'rgba(41, 230, 211, 0.5)',
  text: '#fff1e8',
  muted: '#ffb8c9',
  dim: '#c27ea0',
  a1: '#ff5ea8',
  a2: '#29e6d3',
  a3: '#ffb347',
  ink: '#1a0716',
  bad: '#ff4d5e',
  top: 'rgba(26, 8, 40, 0.78)',
  btn: 'rgba(70, 22, 90, 0.72)',
  cell: 'rgba(80, 26, 100, 0.5)',
  cell2: 'rgba(110, 34, 120, 0.5)',
  lcdBg: '#12051f',
  lcdFg: '#29e6d3',
  knobTrack: '#4c1c62',
  codeBg: 'rgba(22, 7, 36, 0.86)',
  codeText: '#fff1e8',
  hDrums: '#ffb347',
  hKeys: '#29e6d3',
  hSynths: '#ff5ea8',
  hBass: '#7dffb3',
  rollA: '#260c3a',
  rollB: '#1c0830',
  keyW: '#fff1e8',
  keyB: '#1a0716',
  noteText: '#1a0716',
  hlKw: '#ff5ea8',
  hlStr: '#ffb347',
  hlNum: '#29e6d3',
  hlCom: '#a07090',
  hlFn: '#7dffb3',
  hlType: '#ff8a5b',
};

const MODERN: ThemeTokens = {
  id: 'modern',
  name: 'Modern',
  note: 'Clean, dark and glassy',
  isLight: false,
  font: 'system',
  buttonLook: 'solid',
  radius: { button: 9, panel: 12 },
  glow: undefined,
  isCrt: false,
  backdrop: undefined,
  bg: '#07090e',
  bg2: '#0a0d14',
  panel: '#0e121b',
  panel2: '#131926',
  raise: '#1b2232',
  line: 'rgba(255, 255, 255, 0.08)',
  line2: 'rgba(255, 255, 255, 0.14)',
  text: '#e7eaf2',
  muted: '#8a93a8',
  dim: '#5d6578',
  a1: '#62ffa8',
  a2: '#f472b6',
  a3: '#22d3ee',
  ink: '#04110a',
  bad: '#f87171',
  top: '#090c13',
  btn: '#121725',
  cell: '#161c2a',
  cell2: '#1c2334',
  lcdBg: '#03110b',
  lcdFg: '#62ffa8',
  knobTrack: '#232a3a',
  codeBg: '#080b12',
  codeText: '#c9d1e0',
  hDrums: '#fb923c',
  hKeys: '#7dd3fc',
  hSynths: '#a78bfa',
  hBass: '#f0abfc',
  rollA: '#10151f',
  rollB: '#0a0d14',
  keyW: '#d9dee8',
  keyB: '#141822',
  noteText: '#111827',
  hlKw: '#f472b6',
  hlStr: '#fbbf24',
  hlNum: '#c4b5fd',
  hlCom: '#5f6b82',
  hlFn: '#7dd3fc',
  hlType: '#5eead4',
};

/** The web studio's themes, in the order its picker lists them; PetarByte OS is the default. */
export const THEMES: readonly [ThemeTokens, ...ThemeTokens[]] = [
  OS,
  AMBER,
  DOS,
  BEIGE,
  SYNTH,
  COAST,
  MODERN,
];
