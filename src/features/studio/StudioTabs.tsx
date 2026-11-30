import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

/** The studio's views, as the web studio's channel rack and its piano roll tab. */
export type StudioView = 'rack' | 'roll';

const VIEW_LABELS = {
  rack: 'Channel rack',
  roll: 'Piano roll',
} as const satisfies Record<StudioView, string>;
const VIEWS = ['rack', 'roll'] as const satisfies readonly StudioView[];
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type StudioTabsProps = {
  readonly view: StudioView;
  readonly onChange: (view: StudioView) => void;
};

/** Switches between the channel rack and the piano roll. */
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
            <Text style={[styles.label, isSelected && styles.selectedLabel]}>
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
