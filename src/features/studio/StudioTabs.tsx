import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { StudioPlace } from '@/domain/coach/coachCommands';
import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

/**
 * The studio's views: the channel rack, the piano roll, the song's patterns and key, the mixer,
 * and the song as code.
 */
export type StudioView = StudioPlace;

const VIEW_LABELS = {
  rack: 'Rack',
  roll: 'Piano roll',
  song: 'Song',
  mixer: 'Mixer',
  code: 'Code',
} as const satisfies Record<StudioView, string>;
const VIEWS = ['rack', 'roll', 'song', 'mixer', 'code'] as const satisfies readonly StudioView[];
const PRESSED_SCALE = 0.96;
/** On a narrow phone a long label shrinks this far before it is cut. */
const MIN_LABEL_SCALE = 0.75;
const IS_IOS = Platform.OS === 'ios';

type StudioTabsProps = {
  readonly view: StudioView;
  readonly onChange: (view: StudioView) => void;
};

/** Switches between the studio's views. */
export const StudioTabs: FC<StudioTabsProps> = memo(({ view, onChange }) => {
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {VIEWS.map((option) => {
        const isSelected = option === view;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option)}
            style={({ pressed }) => [
              styles.tab,
              isSelected && styles.selected,
              IS_IOS && pressed && styles.pressed,
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={MIN_LABEL_SCALE}
              style={[styles.label, isSelected && styles.selectedLabel]}
            >
              {VIEW_LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});
StudioTabs.displayName = 'StudioTabs';

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.xs / 2,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  tab: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tab,
    borderCurve: 'continuous',
  },
  selected: {
    backgroundColor: colors.row,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    color: colors.secondaryLabel,
  },
  selectedLabel: {
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
});
