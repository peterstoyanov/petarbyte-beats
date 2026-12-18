import { PALETTE } from './palette';
import { createArt, type StoreArt } from './scene/art';

/** The size Google Play asks the feature graphic to be, in CSS pixels. */
const ART_SIZE = { width: 1024, height: 500 } as const;
/** The app's own typeface, served by the render script beside the page. */
const FONT = 'Share Tech Mono';

declare global {
  // Adding to the browser's own Window type is done with an interface; a type cannot merge.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    storeArt?: StoreArt;
  }
}

/**
 * Starts the art once its font is in: printed characters drawn before it would come out in a
 * fallback face. Opened with ?capture it holds still on the moment the still is taken, ready to
 * be read; otherwise it plays.
 */
const start = async () => {
  // The page's colours are the palette's, so the words and the scene cannot drift apart.
  const { style } = document.documentElement;
  style.setProperty('--backdrop', PALETTE.backdrop);
  style.setProperty('--kicker', PALETTE.kicker);
  style.setProperty('--headline', PALETTE.headline);

  await document.fonts.load(`64px "${FONT}"`);
  const canvas = document.querySelector('canvas');
  if (canvas === null) throw new Error('The page has no canvas to draw on.');

  const isCapture = new URLSearchParams(window.location.search).has('capture');
  const art = await createArt({ canvas, ...ART_SIZE, font: FONT, isCapture });
  // Left on the page so a script driving the browser can draw any moment of the animation.
  window.storeArt = art;
  if (isCapture) art.renderAt(art.heroTime);
  else art.play();
  document.body.dataset.ready = 'true';
};

start().catch((error: unknown) => {
  document.body.dataset.failed = error instanceof Error ? error.message : String(error);
});
