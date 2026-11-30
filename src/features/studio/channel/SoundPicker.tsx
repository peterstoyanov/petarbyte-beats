import { useRef, type FC } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SOUND_GROUP_LABELS,
  SOUND_GROUPS,
  soundLabel,
  soundsIn,
  type SoundGroup,
  type SoundId,
} from '@/domain/sounds/catalog';
import { colors } from '@/theme/colors';
import { SOUND_GROUP_COLORS } from '@/theme/soundColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

import { PanelButton } from '../PanelButton';
import { PanelSection } from '../PanelSection';

const STRIPE_WIDTH = 4;
const RIPPLE = { color: colors.ripple, foreground: true } as const;
const IS_IOS = Platform.OS === 'ios';
/** A list row dims while pressed on iOS, where it has no ripple. */
const PRESSED_OPACITY = 0.6;
const INSTRUMENT_GROUPS = SOUND_GROUPS.filter((group) => group !== 'Drums');

/** Which sounds the picker offers: all of them, or those a drum or an instrument can change to. */
export type SoundChoice = 'any' | 'drum' | 'instrument';

const GROUPS_OF = {
  any: SOUND_GROUPS,
  drum: ['Drums'],
  instrument: INSTRUMENT_GROUPS,
} as const satisfies Record<SoundChoice, readonly SoundGroup[]>;

type SoundPickerProps = {
  readonly title: string;
  readonly choice: SoundChoice;
  /** The sound the channel plays now, marked in the list. */
  readonly selected?: SoundId;
  readonly onPick: (sound: SoundId) => void;
  readonly onClose: () => void;
};

/** The sound browser: every sound the studio has, by group, as the web studio's. */
export const SoundPicker: FC<SoundPickerProps> = ({ title, choice, selected, onPick, onClose }) => {
  // A second row tapped before the browser closes would add a second channel.
  const hasPicked = useRef(false);
  const pickOnce = (sound: SoundId) => {
    if (hasPicked.current) return;
    hasPicked.current = true;
    onPick(sound);
  };

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="sound-picker"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <PanelButton label="Cancel" onPress={onClose} />
        </View>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={styles.groups}
        >
          {GROUPS_OF[choice].map((group) => (
            <PanelSection key={group} title={SOUND_GROUP_LABELS[group]}>
              <View>
                {soundsIn(group).map((sound) => (
                  <SoundRow
                    key={sound}
                    sound={sound}
                    color={SOUND_GROUP_COLORS[group]}
                    isSelected={sound === selected}
                    onPick={pickOnce}
                  />
                ))}
              </View>
            </PanelSection>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

type SoundRowProps = {
  readonly sound: SoundId;
  readonly color: string;
  readonly isSelected: boolean;
  readonly onPick: (sound: SoundId) => void;
};

const SoundRow: FC<SoundRowProps> = ({ sound, color, isSelected, onPick }) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      android_ripple={RIPPLE}
      onPress={() => onPick(sound)}
      style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
    >
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <Text style={[styles.label, isSelected && styles.selected]}>{soundLabel(sound)}</Text>
      {isSelected && (
        <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.check}>
          ✓
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  title: {
    ...typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
  groups: {
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.row,
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  stripe: {
    width: STRIPE_WIDTH,
    alignSelf: 'stretch',
  },
  label: {
    ...typography.body,
    flex: 1,
    color: colors.label,
  },
  selected: {
    fontWeight: fontWeight.semibold,
  },
  check: {
    ...typography.body,
    color: colors.accent,
  },
});
