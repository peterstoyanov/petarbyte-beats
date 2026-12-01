import type { TokenKind } from '@/domain/csharp/codeTokens';

/**
 * The code view is dark in either theme, as the web studio's and as most code editors are, with
 * the web's own colors for each kind of token and for the lines that light up while it plays.
 */
export const CODE_COLORS = {
  background: '#0b1020',
  text: '#c9d1e0',
  /** A drum line while it plays. */
  hitLine: 'rgba(249, 115, 22, 0.10)',
  /** The step playing, on a hit and on a rest. */
  stepOn: '#fb923c',
  onStepOn: '#04110a',
  stepAt: 'rgba(125, 211, 252, 0.25)',
} as const;

export const TOKEN_COLORS = {
  comment: '#5f6b82',
  string: '#fbbf24',
  number: '#c4b5fd',
  keyword: '#f472b6',
  type: '#5eead4',
  function: '#7dd3fc',
  plain: CODE_COLORS.text,
} as const satisfies Record<TokenKind, string>;

/** How strongly a sounding note's line takes its channel's color: more on its first step. */
export const NOTE_LINE_OPACITY = { sounding: 0.12, start: 0.3 } as const;
