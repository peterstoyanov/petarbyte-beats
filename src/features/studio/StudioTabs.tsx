import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { StudioPlace } from '@/domain/coach/coachCommands';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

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
const MUSIC_VIEWS = VIEWS.filter((view) => view !== 'code');
const PRESSED_SCALE = 0.96;
const LED_SIZE = 8;
/** On a narrow phone a long label shrinks this far before it is cut. */
const MIN_LABEL_SCALE = 0.75;
const IS_IOS = Platform.OS === 'ios';

type StudioTabsProps = {
  readonly view: StudioView;
  /** Whether the code has a tab; those who asked for music alone are not shown it. */
  readonly hasCode?: boolean;
  readonly onChange: (view: StudioView) => void;
};

/** Switches between the studio's views. */
export const StudioTabs: FC<StudioTabsProps> = memo(({ view, hasCode = true, onChange }) => {
  const styles = useStyles();
  const views = hasCode ? VIEWS : MUSIC_VIEWS;
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {views.map((option) => {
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
            <View style={[styles.led, isSelected && styles.ledOn]} />
            <Text
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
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

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginHorizontal: spacing.lg,
      marginTop: spacing.sm,
    },
    // The web studio's View buttons: a light that is lit for the view on screen.
    tab: {
      flex: 1,
      flexDirection: 'row',
      gap: spacing.xs,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
      ...surfaces.button,
    },
    selected: {
      borderStyle: 'solid',
      borderColor: colors.accent,
      backgroundColor: colors.raised,
    },
    led: {
      width: LED_SIZE,
      height: LED_SIZE,
      borderRadius: LED_SIZE / 2,
      backgroundColor: colors.track,
    },
    ledOn: {
      backgroundColor: colors.accent,
      ...surfaces.glow,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    selectedLabel: {
      color: colors.label,
    },
  }),
);
