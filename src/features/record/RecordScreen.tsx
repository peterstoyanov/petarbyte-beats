import type { FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDED_TAKES, TAKE_ROLES } from '@/domain/recording/guidedTakes';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE, HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { SoundSlot } from './SoundSlot';
import type { SoundRecording, TakeStatus } from './useSoundRecording';

const RECORD_BUTTON_SIZE = 132;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

/** What the screen says under the button, for each state of the take. */
const TAKE_MESSAGES = {
  ready: 'Tap the button, make one sound, and tap again.',
  recording: 'Listening. Make the sound now.',
  kept: 'Got it.',
  'too-quiet': 'That was too quiet to use. Hold the phone closer and try again.',
  'no-microphone': 'The app cannot hear you. Let it use the microphone in Settings.',
  failed: 'The microphone did not record. Try again.',
} as const satisfies Record<TakeStatus['status'], string>;

type RecordScreenProps = {
  readonly recording: SoundRecording;
  readonly onOpenSettings: () => void;
};

/**
 * Records sounds in any order: one large button to record with, and a place for each role of the
 * beat, which a take goes to when it sounds like that role. Beats can be made once there is one.
 */
export const RecordScreen: FC<RecordScreenProps> = ({ recording, onOpenSettings }) => {
  const styles = useStyles();
  const { take, slots } = recording;
  const isRecording = take.status === 'recording';

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <View style={styles.asked}>
          <Text style={styles.kicker}>YOUR SOUNDS</Text>
          <Text
            maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
            accessibilityRole="header"
            style={styles.title}
          >
            Make any sound
          </Text>
          <Text style={styles.hint}>
            Knock, clap, tap a cup, click your tongue. Each sound goes where it fits in the beat.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isRecording ? 'Stop recording' : 'Record'}
          onPress={isRecording ? recording.stop : recording.record}
          style={({ pressed }) => [
            styles.recordButton,
            isRecording && styles.recording,
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            style={[styles.recordLabel, isRecording && styles.onRecording]}
          >
            {isRecording ? 'STOP' : 'REC'}
          </Text>
        </Pressable>

        <Text accessibilityLiveRegion="polite" style={styles.message}>
          {take.status === 'kept'
            ? `That sounded like ${GUIDED_TAKES[take.role].title.toLowerCase()}.`
            : TAKE_MESSAGES[take.status]}
        </Text>
        {take.status === 'no-microphone' && (
          <View style={styles.actions}>
            <Button label="Open Settings" onPress={onOpenSettings} />
          </View>
        )}

        <View style={styles.slots}>
          {TAKE_ROLES.map((role) => (
            <SoundSlot
              key={role}
              role={role}
              kept={slots[role]}
              onListen={recording.listen}
              onMove={recording.move}
              onRemove={recording.remove}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <Button
            label="Make beats"
            isDisabled={!recording.canMakeBeats}
            onPress={recording.makeBeats}
          />
        </View>
        <Text style={styles.privacy}>
          A drum plays wherever there is no sound of yours. Your sounds stay on this phone; nothing
          is uploaded.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      flexGrow: 1,
      justifyContent: 'center',
      gap: spacing.xl,
      padding: spacing.lg,
    },
    asked: {
      gap: spacing.sm,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    title: {
      ...typography.display,
      fontWeight: '800',
      color: colors.accent,
      textShadowColor: colors.glow,
      textShadowRadius: 12,
    },
    hint: {
      ...typography.callout,
      color: colors.label,
    },
    recordButton: {
      alignSelf: 'center',
      width: RECORD_BUTTON_SIZE,
      height: RECORD_BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      ...surfaces.button,
      borderRadius: RECORD_BUTTON_SIZE / 2,
    },
    recording: {
      ...surfaces.buttonOn,
      borderColor: colors.destructive,
      backgroundColor: colors.destructive,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    recordLabel: {
      ...typography.body,
      fontWeight: '800',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.label,
    },
    onRecording: {
      color: colors.onAccent,
    },
    message: {
      ...typography.subhead,
      textAlign: 'center',
      color: colors.label,
    },
    slots: {
      gap: spacing.md,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.sm,
    },
    privacy: {
      ...typography.footnote,
      textAlign: 'center',
      color: colors.secondaryLabel,
    },
  }),
);
