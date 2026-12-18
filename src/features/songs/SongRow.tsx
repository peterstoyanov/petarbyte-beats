import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { SongRecipe } from '@/domain/composer/composeSong';
import type { Preset } from '@/presets/catalog';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

/** iOS shows a press by shrinking what is pressed a little; Android uses its ripple instead. */
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type SongRowProps = {
  readonly preset: Preset;
  readonly isPlaying: boolean;
  readonly onOpen: (preset: Preset) => void;
  readonly onPlay: (preset: Preset) => void;
  readonly onStop: () => void;
  /** Hears a composed song with the person's own sounds. */
  readonly onMakeWithMySounds: (recipe: SongRecipe) => void;
};

/**
 * One song: tap its title to open it in the studio, or its Play button to listen first. The two
 * are side by side, not nested, so screen readers reach both. A composed song that plays offers
 * to be made with the person's own sounds, the moment they like what they hear.
 */
export const SongRow: FC<SongRowProps> = memo(
  ({ preset, isPlaying, onOpen, onPlay, onStop, onMakeWithMySounds }) => {
    const styles = useStyles();
    const ripples = useRipples();
    const recipe = 'recipe' in preset ? preset.recipe : undefined;
    return (
      <View style={styles.panel}>
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open ${preset.title}`}
            accessibilityHint={preset.note}
            android_ripple={ripples.over}
            onPress={() => onOpen(preset)}
            style={({ pressed }) => [styles.open, IS_IOS && pressed && styles.pressed]}
          >
            <Text style={styles.title}>{preset.title}</Text>
            <Text style={styles.note}>{preset.note}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isPlaying ? 'Stop' : 'Play'} ${preset.title}`}
            android_ripple={ripples.over}
            onPress={() => (isPlaying ? onStop() : onPlay(preset))}
            style={({ pressed }) => [styles.listen, IS_IOS && pressed && styles.pressed]}
          >
            <Text style={styles.action}>{isPlaying ? 'Stop' : 'Play'}</Text>
          </Pressable>
        </View>
        {isPlaying && recipe !== undefined && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Make ${preset.title} with my sounds`}
            accessibilityHint="Its drums play the sounds you record"
            android_ripple={ripples.over}
            onPress={() => onMakeWithMySounds(recipe)}
            style={({ pressed }) => [styles.mine, IS_IOS && pressed && styles.pressed]}
          >
            <Text style={styles.action}>Make it with my sounds</Text>
            <Text style={styles.note}>Its drums play a knock, a clap and a tick of yours</Text>
          </Pressable>
        )}
      </View>
    );
  },
);
SongRow.displayName = 'SongRow';

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    panel: {
      ...surfaces.panel,
      overflow: 'hidden',
    },
    row: {
      minHeight: MIN_TOUCH_TARGET,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    mine: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    open: {
      flex: 1,
      justifyContent: 'center',
      gap: spacing.xs,
      paddingLeft: spacing.lg,
      paddingRight: spacing.sm,
      paddingVertical: spacing.md,
    },
    listen: {
      minWidth: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    title: {
      ...typography.body,
      color: colors.label,
    },
    note: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    action: {
      ...typography.subhead,
      color: colors.accent,
    },
  }),
);
