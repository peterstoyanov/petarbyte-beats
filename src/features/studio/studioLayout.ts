import { widthClassOf } from '@/theme/layout';

/** The width of the rail of views down the left side of a wide studio. */
export const RAIL_WIDTH = 88;

/** Below this height a side column of code leaves the beat too little room, as on a phone on its side. */
const CODE_BESIDE_MIN_HEIGHT = 600;
const CODE_SHARE = 0.4;
const NARROWEST_CODE = 360;
const WIDEST_CODE = 520;

type StudioRoom = {
  /** The studio's width and height, inside the screen's safe area. */
  readonly width: number;
  readonly height: number;
  /** Whether the person asked to see the code at all. */
  readonly hasCode: boolean;
};

export type StudioLayout = {
  /** Whether the views are a rail down the left, rather than tabs at the bottom. */
  readonly hasRail: boolean;
  /** How wide the code beside the music is, or undefined when the code is a view of its own. */
  readonly codeWidth: number | undefined;
  /** How wide the view in the middle is, the beat or the notes, for their steps to fit it. */
  readonly stageWidth: number;
};

/**
 * How the studio uses the room it has. A phone held upright keeps the tabs at the bottom, under
 * the thumb. From an unfolded phone or a tablet upright, the views go down a rail on the left, so
 * the music gets the height. On a tablet on its side, the code stays open beside the music, so a
 * step drawn shows up in the code as it is drawn.
 */
export const studioLayout = ({ width, height, hasCode }: StudioRoom): StudioLayout => {
  const widthClass = widthClassOf(width);
  const hasRail = widthClass !== 'compact';
  const isCodeBeside = hasCode && widthClass === 'expanded' && height >= CODE_BESIDE_MIN_HEIGHT;
  const codeWidth = isCodeBeside
    ? Math.round(Math.min(WIDEST_CODE, Math.max(NARROWEST_CODE, width * CODE_SHARE)))
    : undefined;
  return {
    hasRail,
    codeWidth,
    stageWidth: width - (hasRail ? RAIL_WIDTH : 0) - (codeWidth ?? 0),
  };
};
