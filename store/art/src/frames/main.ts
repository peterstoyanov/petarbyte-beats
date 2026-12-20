import { isLocale } from '@/domain/i18n/locales';

import { PALETTE } from '../palette';
import { FRAME_SIZES, isFrameSize } from './sizes';
import { SHOTS, type ShotName } from '../screens/shots';

/** The app's own typeface for its name, served by the frames script beside the page. */
const FONT = 'Share Tech Mono';

const isShotName = (text: string): text is ShotName => Object.hasOwn(SHOTS, text);

const elementOf = <Kind extends HTMLElement>(selector: string, kind: new () => Kind): Kind => {
  const element = document.querySelector(selector);
  if (!(element instanceof kind)) throw new Error(`The page has no ${selector}.`);
  return element;
};

/**
 * Lays one screenshot out as the stores show it: its headline in the language above the phone,
 * on the art's green, at the size the address asks for. It says it is ready once the picture and
 * the fonts are in, so nothing is captured half drawn.
 */
const start = async () => {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot') ?? '';
  const locale = params.get('locale') ?? '';
  const size = params.get('size') ?? '';
  if (!isShotName(shot) || !isLocale(locale) || !isFrameSize(size)) {
    throw new Error(`No frame for ${shot}, ${locale}, ${size}.`);
  }
  const { width, height, phonePercent } = FRAME_SIZES[size];
  const { style } = document.documentElement;
  style.setProperty('--width', `${width}px`);
  style.setProperty('--height', `${height}px`);
  style.setProperty('--phone-width', `${(width * phonePercent) / 100}px`);
  style.setProperty('--backdrop', PALETTE.backdrop);
  style.setProperty('--headline', PALETTE.headline);
  style.setProperty('--kicker', PALETTE.kicker);
  style.setProperty('--body', PALETTE.body);
  document.documentElement.lang = locale;

  elementOf('.headline', HTMLHeadingElement).textContent = SHOTS[shot].headline[locale];
  const screen = elementOf('.screen', HTMLImageElement);
  screen.src = `/screens/${locale}/${shot}.png`;
  await Promise.all([screen.decode(), document.fonts.load(`40px "${FONT}"`), document.fonts.ready]);
  document.body.dataset.ready = 'true';
};

start().catch((error: unknown) => {
  document.body.dataset.failed = error instanceof Error ? error.message : String(error);
});
