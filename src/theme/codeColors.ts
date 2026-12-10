/**
 * The colors the web studio lights the code with while it plays, the same in every theme. The
 * code's own colors come from the theme.
 */
export const CODE_COLORS = {
  /** A drum line on a step that hits. */
  hitLine: 'rgba(249, 115, 22, 0.10)',
  /** The step playing, on a hit and on a rest. */
  stepOn: '#fb923c',
  onStepOn: '#04110a',
  stepAt: 'rgba(125, 211, 252, 0.25)',
} as const;

/** How strongly a sounding note's line takes its channel's color: more on its first step. */
export const NOTE_LINE_OPACITY = { sounding: 0.12, start: 0.3 } as const;
