import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { soundLabel } from '@/domain/sounds/catalog';
import type { InstrumentChannel } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { soundColor } from '@/theme/soundColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const CHIP_RADIUS = MIN_TOUCH_TARGET / 2;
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
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        accessibilityRole="tablist"
      >
        {channels.map((channel) => {
          const isSelected = channel.id === selectedId;
          return (
            <Pressable
              key={channel.id}
              accessibilityRole="tab"
              accessibilityLabel={`${channel.id}, ${soundLabel(channel.sound)}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(channel.id)}
              style={({ pressed }) => [
                styles.chip,
                { borderLeftColor: soundColor(channel.sound) },
                isSelected && styles.selected,
                IS_IOS && pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.label, isSelected && styles.selectedLabel]}>{channel.id}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  },
);
RollChannelPicker.displayName = 'RollChannelPicker';

const styles = StyleSheet.create({
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: CHIP_RADIUS,
    borderCurve: 'continuous',
    borderLeftWidth: CHIP_STRIPE_WIDTH,
    backgroundColor: colors.cell,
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
