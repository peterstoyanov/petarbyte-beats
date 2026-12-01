import type { TokenKind } from '@/domain/csharp/codeTokens';

import { OS_THEME } from './osTheme';

/**
 * The code view in the web studio's PetarByte OS look, with the web's own colors for the lines
 * that light up while it plays.
 */
export const CODE_COLORS = {
  background: OS_THEME.codeBg,
  text: OS_THEME.codeText,
  /** A drum line on a step that hits. */
  hitLine: 'rgba(249, 115, 22, 0.10)',
  /** The step playing, on a hit and on a rest. */
  stepOn: '#fb923c',
  onStepOn: '#04110a',
  stepAt: 'rgba(125, 211, 252, 0.25)',
} as const;

/**
 * The web studio's token colors in its PetarByte OS look. Comments are a little lighter than the
 * web's #2f7d57, which is too faint to read on this background (4.0:1; this is 5.8:1).
 */
export const TOKEN_COLORS = {
  comment: '#3f9a6c',
  string: OS_THEME.hlStr,
  number: OS_THEME.hlNum,
  keyword: OS_THEME.hlKw,
  type: OS_THEME.hlType,
  function: OS_THEME.hlFn,
  plain: CODE_COLORS.text,
} as const satisfies Record<TokenKind, string>;

/** How strongly a sounding note's line takes its channel's color: more on its first step. */
export const NOTE_LINE_OPACITY = { sounding: 0.12, start: 0.3 } as const;
