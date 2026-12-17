import { memo, type FC } from 'react';
import Svg, { Path } from 'react-native-svg';

const SIZE = 16;

type PlayIconProps = {
  readonly color: string;
};

/** A play triangle, drawn so it sits on the optical centre rather than the box's. */
export const PlayIcon: FC<PlayIconProps> = memo(({ color }) => (
  <Svg
    width={SIZE}
    height={SIZE}
    viewBox="0 0 16 16"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <Path
      d="M4.5 2.5v11a.75.75 0 0 0 1.14.64l8.8-5.5a.75.75 0 0 0 0-1.28l-8.8-5.5A.75.75 0 0 0 4.5 2.5Z"
      fill={color}
    />
  </Svg>
));
PlayIcon.displayName = 'PlayIcon';
