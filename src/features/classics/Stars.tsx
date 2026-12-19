import { memo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { STARS, type Star } from '@/domain/classics/progress';
import { useMessages } from '@/features/language/LanguageProvider';
import { useTheme } from '@/theme/ThemeProvider';

import { CLASSICS_MESSAGES } from './classicsMessages';

/** A five-pointed star on a 24 by 24 grid. */
const STAR_PATH =
  'M12 2.8l2.75 5.6 6.15.9-4.45 4.35 1.05 6.1L12 16.85 6.5 19.75l1.05-6.1L3.1 9.3l6.15-.9L12 2.8Z';

type StarsProps = {
  readonly earned: readonly Star[];
  readonly size?: number;
};

/** The four stars of a theme, the earned ones filled in the accent, said as a count. */
export const Stars: FC<StarsProps> = memo(({ earned, size = 14 }) => {
  const words = useMessages(CLASSICS_MESSAGES).home;
  return (
    <View
      accessible
      accessibilityLabel={words.stars(earned.length, STARS.length)}
      style={styles.row}
    >
      {STARS.map((star) => (
        <StarShape key={star} isEarned={earned.includes(star)} size={size} />
      ))}
    </View>
  );
});
Stars.displayName = 'Stars';

type StarShapeProps = {
  readonly isEarned: boolean;
  readonly size: number;
};

/** One star: filled when earned, an outline when still to earn. Hidden from screen readers. */
export const StarShape: FC<StarShapeProps> = ({ isEarned, size }) => {
  const { colors } = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={STAR_PATH}
        fill={isEarned ? colors.accent : 'none'}
        stroke={isEarned ? colors.accent : colors.tertiaryLabel}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 2,
  },
});
