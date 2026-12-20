/**
 * The sizes the stores take screenshots at, in pixels. Apple's is the 6.9-inch iPhone, which it
 * scales down for every smaller one. Google Play refuses a side more than twice the other, which a
 * phone's own screenshot is, so its pictures are 9:16 with the phone set inside.
 */
export const FRAME_SIZES = {
  apple: { width: 1320, height: 2868, phonePercent: 84 },
  /** Wider than tall Apple's, so the phone is narrower to leave its words room above it. */
  play: { width: 1080, height: 1920, phonePercent: 66 },
} as const;

export type FrameSize = keyof typeof FRAME_SIZES;

export const isFrameSize = (text: string): text is FrameSize => Object.hasOwn(FRAME_SIZES, text);
