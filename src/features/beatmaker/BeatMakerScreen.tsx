import type { FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BEAT_STYLES } from '@/domain/beatmaker/beatStyles';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { BeatGrid } from './BeatGrid';
import type { BeatMaker } from './useBeatMaker';

const PLAY_BUTTON_SIZE = 112;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type BeatMakerScreenProps = {
  readonly maker: BeatMaker;
};

/**
 * Beats of the person's own sounds, one at a time: the style and the steps of the one playing, a
 * large button to play and stop it, another one, never this one again, a like, and the way into
 * the studio with the one they want.
 */
export const BeatMakerScreen: FC<BeatMakerScreenProps> = ({ maker }) => {
  const styles = useStyles();
  const { beat, isPlaying } = maker;

  if (beat === undefined) {
    return (
      <SafeAreaView edges={['bottom']} style={[styles.screen, styles.content]}>
        <Text style={styles.message}>Making a beat of your sounds…</Text>
      </SafeAreaView>
    );
  }

  const { plan } = beat;
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.about}>
          <Text style={styles.kicker}>BEAT {beat.number}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {BEAT_STYLES[plan.recipe.style].name}
          </Text>
          <Text style={styles.detail}>
            {plan.bpm} BPM · swing {plan.swing}%
          </Text>
        </View>

        <BeatGrid steps={plan.steps} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Stop' : 'Play'}
          onPress={maker.togglePlay}
          style={({ pressed }) => [
            styles.playButton,
            isPlaying && styles.playing,
            IS_IOS && pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.playLabel, isPlaying && styles.onPlaying]}>
            {isPlaying ? 'STOP' : 'PLAY'}
          </Text>
        </Pressable>

        <View style={styles.actions}>
          <Button label="Again" spoken="Another beat" onPress={maker.again} />
          <Button label="Not this one" spoken="Never this beat again" onPress={maker.skip} />
          <Button
            label={beat.isLiked ? 'Liked' : 'Like'}
            spoken={beat.isLiked ? 'Liked. Tap to take the like back' : 'Like'}
            onPress={maker.toggleLike}
          />
        </View>
        <View style={styles.actions}>
          <Button label="Open in the studio" onPress={maker.open} />
        </View>

        <Text style={styles.footnote}>
          A beat you turn down never comes back, and the styles you like come more often. This is
          kept on this phone only.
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
      flexGrow: 1,
      justifyContent: 'center',
      gap: spacing.xl,
      padding: spacing.lg,
    },
    about: {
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
    detail: {
      ...typography.callout,
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    playButton: {
      alignSelf: 'center',
      width: PLAY_BUTTON_SIZE,
      height: PLAY_BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      ...surfaces.button,
      borderRadius: PLAY_BUTTON_SIZE / 2,
    },
    playing: {
      ...surfaces.buttonOn,
      borderColor: colors.accentAlt,
      backgroundColor: colors.accentAlt,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    playLabel: {
      ...typography.body,
      fontWeight: '800',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.label,
    },
    onPlaying: {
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
    footnote: {
      ...typography.footnote,
      textAlign: 'center',
      color: colors.secondaryLabel,
    },
  }),
);
