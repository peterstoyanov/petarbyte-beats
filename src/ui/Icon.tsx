import { memo, type FC } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * The icons the studio draws. They are drawn rather than typed, so iOS never turns them into
 * color emoji and every Android phone draws them the same, unlike symbols such as ▶ and ●.
 */
export type IconName =
  | 'play'
  | 'stop'
  | 'undo'
  | 'redo'
  | 'record'
  | 'help'
  | 'beat'
  | 'notes'
  | 'song'
  | 'mix'
  | 'code'
  | 'stepBack'
  | 'stepForward'
  | 'metronome';

const STROKE_WIDTH = 2;

type IconProps = {
  readonly name: IconName;
  readonly color: string;
  readonly size?: number;
};

/** An icon on a 24 by 24 grid, drawn in one color and hidden from screen readers. */
export const Icon: FC<IconProps> = memo(({ name, color, size = 24 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={STROKE_WIDTH}
    strokeLinecap="round"
    strokeLinejoin="round"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <Shape name={name} color={color} />
  </Svg>
));
Icon.displayName = 'Icon';

const Shape: FC<Omit<IconProps, 'size'>> = ({ name, color }) => {
  switch (name) {
    case 'play':
      // Set right of the box's centre, where a triangle looks centred.
      return (
        <Path
          d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z"
          fill={color}
        />
      );
    case 'stop':
      return <Rect x={6} y={6} width={12} height={12} rx={2} fill={color} />;
    case 'undo':
      return <Path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />;
    case 'redo':
      return <Path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />;
    case 'record':
      return <Circle cx={12} cy={12} r={7} fill={color} stroke="none" />;
    case 'help':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17.2h.01" />
        </>
      );
    case 'beat':
      return (
        <>
          <Rect x={4} y={4} width={6} height={6} rx={1} />
          <Rect x={14} y={4} width={6} height={6} rx={1} fill={color} />
          <Rect x={4} y={14} width={6} height={6} rx={1} fill={color} />
          <Rect x={14} y={14} width={6} height={6} rx={1} />
        </>
      );
    case 'notes':
      return (
        <>
          <Rect x={3} y={4} width={18} height={16} rx={2} />
          <Path d="M8 4v10M12 4v16M16 4v10" />
        </>
      );
    case 'song':
      return <Path d="M4 6h10M4 12h16M4 18h7" />;
    case 'mix':
      return <Path d="M6 4v16M12 4v16M18 4v16M4 14h4M10 8h4M16 16h4" />;
    case 'code':
      return <Path d="m9 7-5 5 5 5M15 7l5 5-5 5" />;
    case 'stepBack':
      return (
        <>
          <Path d="M6 5v14" />
          <Path
            d="M18 6.2v11.6a.8.8 0 0 1-1.2.7L9 12.7a.8.8 0 0 1 0-1.4l7.8-5.8a.8.8 0 0 1 1.2.7Z"
            fill={color}
          />
        </>
      );
    case 'stepForward':
      return (
        <>
          <Path d="M18 5v14" />
          <Path
            d="M6 6.2v11.6a.8.8 0 0 0 1.2.7l7.8-5.8a.8.8 0 0 0 0-1.4L7.2 5.5a.8.8 0 0 0-1.2.7Z"
            fill={color}
          />
        </>
      );
    case 'metronome':
      return <Path d="M9.5 3h5L19 21H5L9.5 3ZM6.5 15h11M12 15l5-9" />;
  }
};
