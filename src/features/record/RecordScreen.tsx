import type { FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDED_TAKES, TAKE_ROLES } from '@/domain/recording/guidedTakes';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { TakeWaveform } from './TakeWaveform';
import type { GuidedRecording, TakeStatus } from './useGuidedRecording';

const RECORD_BUTTON_SIZE = 132;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

/** What the screen says under the button, for each state of the take. */
const TAKE_MESSAGES = {
  ready: 'Tap the button, make the sound once, and tap again.',
  recording: 'Listening. Make the sound now.',
  kept: 'Got it. Listen to it, record it again, or go on.',
  'too-quiet': 'That was too quiet to use. Hold the phone closer and try again.',
  'no-microphone': 'The app cannot hear you. Let it use the microphone in Settings.',
  failed: 'The microphone did not record. Try again.',
} as const satisfies Record<TakeStatus['status'], string>;

type RecordScreenProps = {
  readonly recording: GuidedRecording;
  readonly onOpenSettings: () => void;
};

/**
 * Records the sounds of a first beat, one at a time: what to record and things that make such a
 * sound, one large button to record with, and the take drawn and played back once it is in.
 */
export const RecordScreen: FC<RecordScreenProps> = ({ recording, onOpenSettings }) => {
  const styles = useStyles();
  const { role, roleIndex, take } = recording;
  const asked = GUIDED_TAKES[role];
  const isLast = roleIndex === TAKE_ROLES.length - 1;
  const isRecording = take.status === 'recording';

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.asked}>
          <Text style={styles.kicker}>
            SOUND {roleIndex + 1} OF {TAKE_ROLES.length}
          </Text>
          <Text accessibilityRole="header" style={styles.title}>
            {asked.title}
          </Text>
          <Text style={styles.hint}>{asked.hint}</Text>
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
          <Text style={[styles.recordLabel, isRecording && styles.onRecording]}>
            {isRecording ? 'STOP' : 'REC'}
          </Text>
        </Pressable>

        <Text accessibilityLiveRegion="polite" style={styles.message}>
          {TAKE_MESSAGES[take.status]}
        </Text>

        {take.status === 'kept' && (
          <>
            <TakeWaveform waveform={take.waveform} />
            <View style={styles.actions}>
              <Button label="Listen" onPress={recording.listen} />
              <Button label="Again" onPress={recording.redo} />
              <Button label={isLast ? 'Make the beat' : 'Next sound'} onPress={recording.next} />
            </View>
          </>
        )}
        {take.status === 'no-microphone' && (
          <View style={styles.actions}>
            <Button label="Open Settings" onPress={onOpenSettings} />
          </View>
        )}

        <Text style={styles.privacy}>Your sounds stay on this phone. Nothing is uploaded.</Text>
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
