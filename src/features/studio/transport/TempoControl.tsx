import { useState, type FC } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { SONG_LIMITS } from '@/domain/song/limits';
import { useMessages } from '@/features/language/LanguageProvider';
import { Scanlines } from '@/features/look/Scanlines';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { StepperButton } from './StepperButton';
import { TRANSPORT_MESSAGES } from './transportMessages';

/** Room for three digits, and no more, so tempo and swing share one line on a phone. */
const TEMPO_FIELD_WIDTH = 60;
/** The digits are as large as the web's display's. */
const LCD_FONT_SIZE = 30;
const LCD_GLOW_RADIUS = 10;
/** The web's LCD has its own scanlines, a little darker than the screen's. */
const LCD_SCANLINE_DARKNESS = 0.3;
const MAX_DIGITS = 3;
/** The display's digits are drawn at its own size, as a hardware display's are; they already read large. */
const LCD_MAX_FONT_SCALE = 1;

type TempoControlProps = {
  readonly bpm: number;
  readonly onChange: (bpm: number) => void;
};

/**
 * The tempo, typed in like the web studio's display or nudged a beat per minute at a time. What is
 * typed counts once the field is left; the song keeps the tempo within its limits.
 */
export const TempoControl: FC<TempoControlProps> = ({ bpm, onChange }) => {
  const styles = useStyles();
  const words = useMessages(TRANSPORT_MESSAGES);
  const { min, max } = SONG_LIMITS.bpm;
  /** What is being typed; the song's tempo shows when nothing is. */
  const [draft, setDraft] = useState<string | undefined>(undefined);

  const commit = () => {
    // An empty field reads as NaN, which leaves the tempo as it was.
    if (draft !== undefined) onChange(Number.parseInt(draft, 10));
    setDraft(undefined);
  };

  return (
    <View style={styles.control}>
      <StepperButton
        symbol="−"
        accessibilityLabel={words.slower}
        isDisabled={bpm <= min}
        onPress={() => onChange(bpm - 1)}
      />
      <View style={styles.lcd}>
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.caption}>
          {'BPM\nTEMPO'}
        </Text>
        <TextInput
          accessibilityLabel={words.tempoField}
          value={draft ?? String(bpm)}
          onChangeText={setDraft}
          onEndEditing={commit}
          onSubmitEditing={commit}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={MAX_DIGITS}
          maxFontSizeMultiplier={LCD_MAX_FONT_SCALE}
          selectTextOnFocus
          style={styles.field}
        />
        <Scanlines darkness={LCD_SCANLINE_DARKNESS} />
      </View>
      <StepperButton
        symbol="+"
        accessibilityLabel={words.faster}
        isDisabled={bpm >= max}
        onPress={() => onChange(bpm + 1)}
      />
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    control: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    // The web studio's tempo display: a green LCD with glowing digits.
    lcd: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.sm,
      borderWidth: 1,
      borderColor: colors.outline,
      borderRadius: radius.tab,
      overflow: 'hidden',
      backgroundColor: colors.lcdBackground,
    },
    caption: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.tertiaryLabel,
    },
    field: {
      ...typography.body,
      fontSize: LCD_FONT_SIZE,
      width: TEMPO_FIELD_WIDTH,
      paddingVertical: Platform.select({ android: 0, default: spacing.xs }),
      textAlign: 'right',
      fontVariant: ['tabular-nums'],
      color: colors.lcdText,
      textShadowColor: colors.glow,
      textShadowRadius: LCD_GLOW_RADIUS,
    },
  }),
);
