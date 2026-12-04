import { memo, useId, type FC } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

/** The web's repeating-linear-gradient: a dark line of 1, then a gap of 2. */
const LINE_HEIGHT = 1;
const LINE_PERIOD = 3;
const PATTERN_WIDTH = 8;

type ScanlinesProps = {
  /** How dark each line is, as the web's rgba(0, 0, 0, …). */
  readonly darkness: number;
};

/** An old screen's scanlines over whatever is behind them; they take no touches. */
export const Scanlines: FC<ScanlinesProps> = memo(({ darkness }) => {
  const patternId = `scanlines-${useId()}`;
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern
          id={patternId}
          width={PATTERN_WIDTH}
          height={LINE_PERIOD}
          patternUnits="userSpaceOnUse"
        >
          <Rect width={PATTERN_WIDTH} height={LINE_HEIGHT} fill="#000000" fillOpacity={darkness} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </Svg>
  );
});
Scanlines.displayName = 'Scanlines';
