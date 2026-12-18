import { CanvasTexture, type WebGLRenderer } from 'three';

/** Small: the light is soft all over, so there is no detail to keep sharp. */
const TEXTURE_SIZE = 128;
/** How far in from the texture's edge the lit square starts, so its falloff stays inside. */
const INSET = 0.2;
/** How round the lit square's corners are, as a fraction of the texture. */
const CORNER = 0.16;
/** How soft the lit square's edge is, as a fraction of the texture. */
const SOFTNESS = 0.08;

/**
 * The light under a key's cap: a square with round corners, brightest in the middle and fading
 * before the cap's edge, as a translucent key looks lit from below. White on clear, so each key's
 * colour tints it.
 */
export const keyLightTexture = (renderer: WebGLRenderer): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  if (context === null) throw new Error('This browser cannot draw into a canvas.');
  const inset = TEXTURE_SIZE * INSET;
  const side = TEXTURE_SIZE - 2 * inset;
  context.filter = `blur(${TEXTURE_SIZE * SOFTNESS}px)`;
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.roundRect(inset, inset, side, side, TEXTURE_SIZE * CORNER);
  context.fill();

  const texture = new CanvasTexture(canvas);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
};
