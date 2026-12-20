import { useRef, type FC } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RecordingName } from '@/domain/song/ids';
import { SOUND_GROUPS, soundsIn, type SoundGroup, type SoundId } from '@/domain/sounds/catalog';
import { soundGroupLabelIn, soundLabelIn } from '@/domain/sounds/soundWords';
import type { YourSound } from '@/domain/sounds/yourSound';
import { yourSoundLabel } from '@/domain/sounds/yourSoundName';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { PanelSection } from '@/features/studio/PanelSection';
import { useBringIn } from '@/features/yourSounds/useBringIn';
import { useYourSounds } from '@/features/yourSounds/useYourSounds';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';

import { BringInPanel } from './BringInPanel';
import { CHANNEL_MESSAGES } from './channelMessages';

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

/** What a sound of your own can be, for the choice the picker was opened with. */
const YOUR_FORMS_OF = {
  any: ['hit', 'instrument'],
  drum: ['hit'],
  instrument: ['instrument'],
} as const satisfies Record<SoundChoice, readonly YourSound['form'][]>;

/** The form a sound brought in must take for the channel, when the channel decides it. */
const FORM_NEEDED = { any: undefined, drum: 'hit', instrument: 'instrument' } as const;

/** The sounds of your own the picker offers, and what picking or hearing one does. */
export type YourSoundsChoice = {
  /** The one the channel plays now, marked in the list. */
  readonly selected?: RecordingName;
  readonly onPick: (sound: YourSound) => void;
  readonly onHear: (sound: YourSound) => void;
};

type SoundPickerProps = {
  readonly title: string;
  readonly choice: SoundChoice;
  /** The sound the channel plays now, marked in the list. */
  readonly selected?: SoundId;
  readonly onPick: (sound: SoundId) => void;
  /** Plays a sound without picking it. */
  readonly onHear: (sound: SoundId) => void;
  /** Offers the sounds of your own too, and bringing more in from a file. */
  readonly yours?: YourSoundsChoice;
  readonly onClose: () => void;
};

/**
 * The sound browser: the sounds of your own first, and a way to bring one in from a file, then
 * every sound the studio has, by group, as the web studio's.
 */
export const SoundPicker: FC<SoundPickerProps> = ({
  title,
  choice,
  selected,
  onPick,
  onHear,
  yours,
  onClose,
}) => {
  const styles = useStyles();
  const theme = useTheme();
  const { locale } = useLanguage();
  const { picker } = useMessages(CHANNEL_MESSAGES);
  const yourSounds = useYourSounds();
  const bringIn = useBringIn({ form: FORM_NEEDED[choice] });
  const isBringingIn = bringIn.state.step !== 'closed';
  // A second row tapped before the browser closes would add a second channel.
  const hasPicked = useRef(false);
  const pickOnce = (sound: SoundId) => {
    if (hasPicked.current) return;
    hasPicked.current = true;
    onPick(sound);
  };
  const pickYoursOnce = (sound: YourSound) => {
    if (hasPicked.current || yours === undefined) return;
    hasPicked.current = true;
    yours.onPick(sound);
  };
  const forms: readonly YourSound['form'][] = YOUR_FORMS_OF[choice];
  const offered = (yourSounds.sounds ?? []).filter((sound) => forms.includes(sound.form));

  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={isBringingIn ? bringIn.close : onClose}
      testID="sound-picker"
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {isBringingIn ? picker.bringIn : title}
          </Text>
          <Button label={picker.cancel} onPress={isBringingIn ? bringIn.close : onClose} />
        </View>
        {isBringingIn ? (
          <BringInPanel
            bringIn={bringIn}
            isFormFixed={FORM_NEEDED[choice] !== undefined}
            onKept={(sound) => {
              yourSounds.refresh();
              pickYoursOnce(sound);
            }}
          />
        ) : (
          <ScrollView
            contentInsetAdjustmentBehavior="automatic"
            contentContainerStyle={styles.groups}
          >
            {yours !== undefined && (
              <PanelSection title={picker.yourSounds}>
                <View>
                  {offered.map((sound) => (
                    <SoundRow
                      key={sound.name}
                      label={yourSoundLabel(sound.name)}
                      tag={picker.forms[sound.form]}
                      color={theme.colors.accent}
                      isSelected={sound.name === yours.selected}
                      onPick={() => pickYoursOnce(sound)}
                      onHear={() => yours.onHear(sound)}
                    />
                  ))}
                  <BringInRow onPress={bringIn.start} />
                </View>
              </PanelSection>
            )}
            {GROUPS_OF[choice].map((group) => (
              <PanelSection key={group} title={soundGroupLabelIn(group, locale)}>
                <View>
                  {soundsIn(group).map((sound) => (
                    <SoundRow
                      key={sound}
                      label={soundLabelIn(sound, locale)}
                      color={theme.soundGroupColors[group]}
                      isSelected={sound === selected && yours?.selected === undefined}
                      onPick={() => pickOnce(sound)}
                      onHear={() => onHear(sound)}
                    />
                  ))}
                </View>
              </PanelSection>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
};

type SoundRowProps = {
  readonly label: string;
  /** A word after the label, as the kind of a sound of your own. */
  readonly tag?: string;
  readonly color: string;
  readonly isSelected: boolean;
  readonly onPick: () => void;
  readonly onHear: () => void;
};

/** A row picks its sound; the button at its end only plays it, so sounds can be tried first. */
const SoundRow: FC<SoundRowProps> = ({ label, tag, color, isSelected, onPick, onHear }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { picker } = useMessages(CHANNEL_MESSAGES);
  return (
    <View style={styles.rowFrame}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        android_ripple={ripples.over}
        onPress={onPick}
        style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
      >
        <View style={[styles.stripe, { backgroundColor: color }]} />
        <Text style={[styles.label, isSelected && styles.selected]}>{label}</Text>
        {tag !== undefined && <Text style={styles.tag}>{tag}</Text>}
        {isSelected && (
          <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.check}>
            ✓
          </Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={picker.hear(label)}
        android_ripple={ripples.over}
        onPress={onHear}
        style={({ pressed }) => [styles.hear, IS_IOS && pressed && styles.pressed]}
      >
        <Icon name="play" color={color} size={HEAR_ICON_SIZE} />
      </Pressable>
    </View>
  );
};

/** Opens the system's file picker, to bring a recording or a SoundFont in. */
const BringInRow: FC<{ readonly onPress: () => void }> = ({ onPress }) => {
  const styles = useStyles();
  const ripples = useRipples();
  const { picker } = useMessages(CHANNEL_MESSAGES);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={picker.bringInHint}
      android_ripple={ripples.over}
      onPress={onPress}
      style={({ pressed }) => [styles.bringIn, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={styles.bringInTitle}>{picker.bringIn}</Text>
      <Text style={styles.bringInAbout}>{picker.bringInAbout}</Text>
    </Pressable>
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
    tag: {
      ...typography.caption,
      textTransform: 'uppercase',
      color: colors.tertiaryLabel,
    },
    bringIn: {
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      backgroundColor: colors.row,
    },
    bringInTitle: {
      ...typography.body,
      color: colors.accent,
    },
    bringInAbout: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    check: {
      ...typography.body,
      color: colors.accent,
    },
  }),
);
