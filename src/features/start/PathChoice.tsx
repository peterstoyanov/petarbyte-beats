import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { MAKER_PATHS, type MakerPath } from '@/domain/start/makerPath';
import { spacing } from '@/theme/spacing';
import { Rise } from '@/ui/Rise';

import { MAKER_PATH_CHOICES } from './makerPaths';
import { StartCard } from './StartCard';
import { FRAME_PARTS, StartFrame } from './StartFrame';

type PathChoiceProps = {
  readonly onChoose: (path: MakerPath) => void;
};

/**
 * The first question the app asks: what the person came to make. The answer sets the start
 * screen's order and the view the studio opens on, and can be changed from the start screen.
 */
export const PathChoice: FC<PathChoiceProps> = ({ onChoose }) => (
  <StartFrame
    headline="What do you want to make?"
    lead="Music and code are one thing here. Pick how much of each you want to see."
  >
    <View style={styles.choices}>
      {MAKER_PATHS.map((path, index) => (
        <Rise key={path} order={FRAME_PARTS + index}>
          <StartCard
            number={String(index + 1).padStart(2, '0')}
            title={MAKER_PATH_CHOICES[path].title}
            about={MAKER_PATH_CHOICES[path].about}
            onPress={() => onChoose(path)}
          />
        </Rise>
      ))}
    </View>
  </StartFrame>
);

const styles = StyleSheet.create({
  choices: {
    gap: spacing.md,
  },
});
