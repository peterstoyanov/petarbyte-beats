import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import type { InstrumentChannel } from '@/domain/song/types';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import { useLanguage } from '@/features/language/LanguageProvider';
import { SIDEWAYS_ROW } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { soundColorIn } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';

const CHIP_STRIPE_WIDTH = 3;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type RollChannelPickerProps = {
  readonly channels: readonly InstrumentChannel[];
  readonly selectedId: ChannelId;
  readonly onSelect: (channelId: ChannelId) => void;
};

/** Picks whose notes the piano roll shows, as the web studio's channel menu above its roll. */
export const RollChannelPicker: FC<RollChannelPickerProps> = memo(
  ({ channels, selectedId, onSelect }) => {
    const styles = useStyles();
    const { locale } = useLanguage();
    const theme = useTheme();
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={SIDEWAYS_ROW}
        contentContainerStyle={styles.chips}
        accessibilityRole="tablist"
      >
        {channels.map((channel) => {
          const isSelected = channel.id === selectedId;
          return (
            <Pressable
              key={channel.id}
              accessibilityRole="tab"
              accessibilityLabel={`${channel.id}, ${soundLabelIn(channel.sound, locale)}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(channel.id)}
              style={({ pressed }) => [
                styles.chip,
                { borderLeftColor: soundColorIn(theme, channel.sound) },
                isSelected && styles.selected,
                IS_IOS && pressed && styles.pressed,
              ]}
            >
              <Text
                maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
                style={[styles.label, isSelected && styles.selectedLabel]}
              >
                {channel.id}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  },
);
RollChannelPicker.displayName = 'RollChannelPicker';

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    chips: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    chip: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      ...surfaces.button,
      borderStyle: 'solid',
      borderLeftWidth: CHIP_STRIPE_WIDTH,
    },
    selected: {
      borderColor: colors.accent,
      backgroundColor: colors.raised,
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
