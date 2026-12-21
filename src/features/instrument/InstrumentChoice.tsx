import { useState, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { isInstrumentId, type InstrumentId } from '@/domain/sounds/catalog';
import { useMessages } from '@/features/language/LanguageProvider';
import { SoundPicker, type YourSoundsChoice } from '@/features/studio/channel/SoundPicker';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { INSTRUMENT_MESSAGES } from './instrumentMessages';

const PRESSED_SCALE = 0.97;
const IS_IOS = Platform.OS === 'ios';

type InstrumentChoiceProps = {
  /** The name of what plays now: one of the studio's instruments, or a sound of your own. */
  readonly name: string;
  /** The studio's instrument playing now, marked in the list; none while a sound of yours plays. */
  readonly selected?: InstrumentId;
  readonly onPick: (instrument: InstrumentId) => void;
  readonly onHear: (instrument: InstrumentId) => void;
  /** Offers the instruments of your own too, where the screen can play them. */
  readonly yours?: YourSoundsChoice;
};

/**
 * What the notes play on, and the way to change it: a quiet row that opens every instrument the
 * studio has, by group, each to hear before it is picked. The same choice wherever notes are
 * played, so a theme of the classics can be heard on a piano as well as on the strings.
 */
export const InstrumentChoice: FC<InstrumentChoiceProps> = ({
  name,
  selected,
  onPick,
  onHear,
  yours,
}) => {
  const styles = useStyles();
  const words = useMessages(INSTRUMENT_MESSAGES);
  const [isPicking, setIsPicking] = useState(false);
  const close = () => setIsPicking(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={words.changeSpoken(name)}
        onPress={() => setIsPicking(true)}
        style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
        testID="instrument-choice"
      >
        <View style={styles.texts}>
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.kicker}>
            {words.kicker}
          </Text>
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            numberOfLines={1}
            style={styles.name}
          >
            {name}
          </Text>
        </View>
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.change}>
          {words.change}
        </Text>
      </Pressable>
      {isPicking && (
        <SoundPicker
          title={words.title}
          choice="instrument"
          {...(selected === undefined ? {} : { selected })}
          onPick={(picked) => {
            // The picker offers only instruments here; a drum is never one to play notes on.
            if (!isInstrumentId(picked)) return;
            onPick(picked);
            close();
          }}
          onHear={(heard) => {
            if (isInstrumentId(heard)) onHear(heard);
          }}
          {...(yours === undefined
            ? {}
            : {
                yours: {
                  ...yours,
                  onPick: (sound) => {
                    yours.onPick(sound);
                    close();
                  },
                },
              })}
          onClose={close}
        />
      )}
    </>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    row: {
      ...surfaces.panel,
      minHeight: MIN_TOUCH_TARGET + spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    kicker: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    name: {
      ...typography.body,
      color: colors.label,
    },
    change: {
      ...typography.subhead,
      color: colors.accent,
    },
  }),
);
