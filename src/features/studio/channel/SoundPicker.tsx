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
import { PanelSection } from '@/features/studio/PanelSection';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';

const STRIPE_WIDTH = 4;
const HEAR_ICON_SIZE = 18;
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
  /** Plays a sound without picking it. */
  readonly onHear: (sound: SoundId) => void;
  readonly onClose: () => void;
};

/** The sound browser: every sound the studio has, by group, as the web studio's. */
export const SoundPicker: FC<SoundPickerProps> = ({
  title,
  choice,
  selected,
  onPick,
  onHear,
  onClose,
}) => {
  const styles = useStyles();
  const theme = useTheme();
  // A second row tapped before the browser closes would add a second channel.
  const hasPicked = useRef(false);
  const pickOnce = (sound: SoundId) => {
    if (hasPicked.current) return;
    hasPicked.current = true;
    onPick(sound);
  };

  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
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
          <Button label="Cancel" onPress={onClose} />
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
                    color={theme.soundGroupColors[group]}
                    isSelected={sound === selected}
                    onPick={pickOnce}
                    onHear={onHear}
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
  readonly onHear: (sound: SoundId) => void;
};

/** A row picks its sound; the button at its end only plays it, so sounds can be tried first. */
const SoundRow: FC<SoundRowProps> = ({ sound, color, isSelected, onPick, onHear }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const label = soundLabel(sound);
  return (
    <View style={styles.rowFrame}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        android_ripple={ripples.over}
        onPress={() => onPick(sound)}
        style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
      >
        <View style={[styles.stripe, { backgroundColor: color }]} />
        <Text style={[styles.label, isSelected && styles.selected]}>{label}</Text>
        {isSelected && (
          <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.check}>
            ✓
          </Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hear ${label}`}
        android_ripple={ripples.over}
        onPress={() => onHear(sound)}
        style={({ pressed }) => [styles.hear, IS_IOS && pressed && styles.pressed]}
      >
        <Icon name="play" color={color} size={HEAR_ICON_SIZE} />
      </Pressable>
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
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
      color: colors.label,
    },
    groups: {
      gap: spacing.xl,
      paddingBottom: spacing.xxl,
    },
    rowFrame: {
      flexDirection: 'row',
      alignItems: 'stretch',
      backgroundColor: colors.row,
    },
    row: {
      flex: 1,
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
    hear: {
      width: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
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
    selected: {},
    check: {
      ...typography.body,
      color: colors.accent,
    },
  }),
);
