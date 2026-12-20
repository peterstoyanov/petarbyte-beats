import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { StudioPlace } from '@/domain/coach/coachCommands';
import { useMessages } from '@/features/language/LanguageProvider';
import { feelTick } from '@/platform/haptics';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/ui/Icon';

import { STUDIO_MESSAGES } from './studioMessages';

/**
 * The studio's views: the beat (every channel's steps), the notes of an instrument in the piano
 * roll, the song's patterns and key, the mix, and the song as code.
 */
export type StudioView = StudioPlace;

const VIEW_ICONS = {
  rack: 'beat',
  roll: 'notes',
  song: 'song',
  mixer: 'mix',
  code: 'code',
} as const satisfies Record<StudioView, IconName>;
const VIEWS = ['rack', 'roll', 'song', 'mixer', 'code'] as const satisfies readonly StudioView[];
const MUSIC_VIEWS = VIEWS.filter((view) => view !== 'code');
const ICON_SIZE = 22;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
/** A view on the rail has room for its icon and name, one above the other. */
const RAIL_TAB_HEIGHT = 56;

type StudioTabsProps = {
  readonly view: StudioView;
  /** Whether the code has a tab; those who asked for music alone are not shown it. */
  readonly hasCode?: boolean;
  /** Whether the views go down a rail on the left of a wide screen, rather than along the bottom. */
  readonly isRail?: boolean;
  readonly onChange: (view: StudioView) => void;
};

/**
 * Switches between the studio's views, from a row of icons at the bottom, where the thumb is, or on
 * a wide screen from a rail down the left side.
 */
export const StudioTabs: FC<StudioTabsProps> = memo(
  ({ view, hasCode = true, isRail, onChange }) => {
    const styles = useStyles();
    // Plain words for each view, so someone who has never used a studio knows where to look.
    const { views: labels } = useMessages(STUDIO_MESSAGES);
    const { colors } = useTheme();
    const views = hasCode ? VIEWS : MUSIC_VIEWS;
    return (
      <View accessibilityRole="tablist" style={isRail ? styles.rail : styles.tabs}>
        {views.map((option) => {
          const isSelected = option === view;
          const color = isSelected ? colors.accent : colors.secondaryLabel;
          return (
            <Pressable
              key={option}
              accessibilityRole="tab"
              accessibilityLabel={labels[option]}
              accessibilityState={{ selected: isSelected }}
              onPress={() => {
                feelTick();
                onChange(option);
              }}
              style={({ pressed }) => [
                isRail ? styles.railTab : styles.tab,
                IS_IOS && pressed && styles.pressed,
              ]}
            >
              <Icon name={VIEW_ICONS[option]} color={color} size={ICON_SIZE} />
              <Text
                maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
                numberOfLines={1}
                style={[styles.label, isSelected && styles.selectedLabel]}
              >
                {labels[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  },
);
StudioTabs.displayName = 'StudioTabs';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      paddingHorizontal: spacing.sm,
      paddingTop: spacing.xs,
    },
    rail: {
      gap: spacing.sm,
      paddingVertical: spacing.md,
    },
    railTab: {
      minHeight: RAIL_TAB_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    tab: {
      flex: 1,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.caption,
      color: colors.secondaryLabel,
    },
    selectedLabel: {
      color: colors.accent,
      fontWeight: '600',
    },
  }),
);
