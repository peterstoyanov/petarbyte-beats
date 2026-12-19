import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { MAKER_PATHS, type MakerPath } from '@/domain/start/makerPath';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { Rise } from '@/ui/Rise';

import { StartCard } from './StartCard';
import { FRAME_PARTS, StartFrame } from './StartFrame';
import { START_MESSAGES } from './startMessages';

type PathChoiceProps = {
  readonly onChoose: (path: MakerPath) => void;
};

/**
 * The first question the app asks: what the person came to make. The answer sets the start
 * screen's order and the view the studio opens on, and can be changed from the start screen.
 */
export const PathChoice: FC<PathChoiceProps> = ({ onChoose }) => {
  const words = useMessages(START_MESSAGES);
  return (
    <StartFrame headline={words.pathChoice.headline} lead={words.pathChoice.lead}>
      <View style={styles.choices}>
        {MAKER_PATHS.map((path, index) => (
          <Rise key={path} order={FRAME_PARTS + index}>
            <StartCard
              number={String(index + 1).padStart(2, '0')}
              title={words.paths[path].title}
              about={words.paths[path].about}
              onPress={() => onChoose(path)}
            />
          </Rise>
        ))}
      </View>
    </StartFrame>
  );
};

const styles = StyleSheet.create({
  choices: {
    gap: spacing.md,
  },
});
