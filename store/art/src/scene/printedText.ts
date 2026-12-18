import { CanvasTexture, SRGBColorSpace, type WebGLRenderer } from 'three';

/** Large enough that a printed character stays sharp on the biggest key the camera shows. */
const TEXTURE_SIZE = 256;
/** How much of the texture a character's height takes. */
const CHARACTER_SCALE = 0.78;

type PrintedText = {
  readonly text: string;
  readonly font: string;
  /** How many characters wide the texture is, so a word is not squeezed into a square. */
  readonly columns?: number;
  readonly renderer: WebGLRenderer;
};

/**
 * Text drawn white on clear, as a texture to print on a surface: a material's colour tints it.
 * The font must be loaded before this is called, or the browser draws a fallback in its place.
 */
export const printedText = ({ text, font, columns = 1, renderer }: PrintedText): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE * columns;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  if (context === null) throw new Error('This browser cannot draw text into a canvas.');
  context.fillStyle = '#ffffff';
  context.font = `${Math.round(TEXTURE_SIZE * CHARACTER_SCALE)}px "${font}"`;
  context.textAlign = columns === 1 ? 'center' : 'left';
  context.textBaseline = 'middle';
  context.fillText(text, columns === 1 ? TEXTURE_SIZE / 2 : 0, TEXTURE_SIZE / 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
};
