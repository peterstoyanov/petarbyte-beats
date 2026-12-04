/**
 * The web's palm silhouette from theme.css, in a 200 × 400 box: a trunk and six fronds.
 */
const PALM_BOX_WIDTH = 200;
const PALM_BOX_HEIGHT = 400;
export const PALM_VIEW_BOX = `0 0 ${PALM_BOX_WIDTH} ${PALM_BOX_HEIGHT}`;
export const PALM_ASPECT = PALM_BOX_WIDTH / PALM_BOX_HEIGHT;
/** The palm turned around within its box, for the right side. */
export const PALM_MIRRORED = `translate(${PALM_BOX_WIDTH} 0) scale(-1 1)`;
export const PALM_PATHS = [
  'M92 400 C96 300 104 220 120 140 L126 142 C112 220 106 300 104 400Z',
  'M122 140 C100 110 60 104 20 124 C62 116 96 124 118 146Z',
  'M122 140 C112 104 80 80 46 76 C84 92 104 112 116 146Z',
  'M122 140 C130 100 156 80 192 80 C160 96 140 116 128 146Z',
  'M122 140 C150 120 186 124 200 150 C176 136 150 136 128 148Z',
  'M122 140 C126 110 122 84 108 60 C126 80 134 110 128 144Z',
] as const;
export const PALM_COLOR = '#120418';
export const PALM_OPACITY = 0.92;
