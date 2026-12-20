import { memo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TAKE_ROLES, type TakeRole } from '@/domain/recording/guidedTakes';
import { STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { RECORD_MESSAGES } from '@/features/record/recordMessages';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { BEAT_MAKER_MESSAGES } from './beatMakerMessages';

const ROW_HEIGHT = 22;
/** Room for the longest role, CHASQUIDO; a longer one shrinks to fit rather than wraps. */
const LABEL_WIDTH = 72;

type BeatGridProps = {
  readonly steps: Readonly<Record<TakeRole, readonly DrumStep[]>>;
};

/** What each sound plays in the beat, a row of steps each: lit for a hit, brighter for a loud one. */
export const BeatGrid: FC<BeatGridProps> = memo(({ steps }) => {
  const styles = useStyles();
  const words = useMessages(BEAT_MAKER_MESSAGES);
  const { roles } = useMessages(RECORD_MESSAGES);
  const hitsOf = (role: TakeRole) => steps[role].filter((step) => step > 0).length;
  const spoken = TAKE_ROLES.map((role) => words.gridRow(roles[role], hitsOf(role))).join(', ');
  return (
    <View
      accessible
      accessibilityLabel={words.grid(spoken)}
      accessibilityRole="image"
      style={styles.grid}
    >
      {TAKE_ROLES.map((role) => (
        <View key={role} style={styles.row}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.label}>
            {roles[role].toUpperCase()}
          </Text>
          {steps[role].map((step, index) => (
            <View
              // The steps never move, so each one's place is who it is.
              key={index}
              style={[
                styles.step,
                Math.floor(index / STEPS_PER_BEAT) % 2 === 1 && styles.offBeat,
                step === 1 && styles.hit,
                step === 2 && styles.loudHit,
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
});
BeatGrid.displayName = 'BeatGrid';

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    grid: {
      gap: spacing.xs,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 1,
    },
    label: {
      ...typography.caption,
      width: LABEL_WIDTH,
      alignSelf: 'center',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    step: {
      flex: 1,
      borderRadius: 1,
      backgroundColor: colors.cell,
    },
    offBeat: {
      backgroundColor: colors.cellAlternate,
    },
    hit: {
      backgroundColor: colors.accent,
    },
    loudHit: {
      backgroundColor: colors.loudStep,
      ...surfaces.glow,
    },
  }),
);
