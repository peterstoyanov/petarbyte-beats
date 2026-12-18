import type { FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDuration, songSeconds } from '@/domain/song/timing';
import type { Song } from '@/domain/song/types';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE, HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { BeatGrid } from './BeatGrid';
import { beatDetails, beatName } from './beatName';
import type { BeatMaker, BeatPart } from './useBeatMaker';
import type { TuneStatus } from './useTuneTake';
import type { VideoExport } from './useVideoExport';

const PLAY_BUTTON_SIZE = 112;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

/** What the screen says about the tune, but for one kept, which names its key. */
const TUNE_MESSAGES = {
  none: 'Hum or whistle a few notes, and every beat plays them as its hook.',
  recording: 'Listening. Hum or whistle now.',
  'no-tune': 'No notes were heard. Hum or whistle a little longer, and clearly.',
  'no-microphone': 'The app cannot hear you. Let it use the microphone in Settings.',
  failed: 'The microphone did not record. Try again.',
} as const satisfies Record<Exclude<TuneStatus, 'kept'>, string>;

type BeatMakerScreenProps = {
  readonly maker: BeatMaker;
  readonly video: VideoExport;
  readonly onOpenSettings: () => void;
};

/**
 * Songs of the person's own sounds, one at a time: the genre, the sections and the steps of the
 * one playing, a large button to play and stop it, its hook or the whole song, another one, never
 * this one again, a like, and the way into the studio with the one they want.
 */
export const BeatMakerScreen: FC<BeatMakerScreenProps> = ({ maker, video, onOpenSettings }) => {
  const styles = useStyles();
  const { beat, isPlaying, tune } = maker;

  if (beat === undefined) {
    return (
      <SafeAreaView edges={['bottom']} style={[styles.screen, styles.content]}>
        <Text style={styles.message}>Making a beat of your sounds…</Text>
      </SafeAreaView>
    );
  }

  const { plan, song } = beat;
  const name = beatName(plan.recipe);
  const parts: readonly Choice<BeatPart>[] = [
    { value: 'hook', label: 'The hook' },
    { value: 'song', label: `Whole song, ${formatDuration(songSeconds(song))}` },
  ];
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <View style={styles.about}>
          <Text style={styles.kicker}>BEAT {beat.number}</Text>
          <Text
            maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
            accessibilityRole="header"
            style={styles.title}
          >
            {name.title}
          </Text>
          <Text style={styles.detail}>
            {beatDetails(name, [`${song.bpm} BPM`, `swing ${song.swing}%`, song.key])}
          </Text>
          <Text style={styles.sections}>{sectionsOf(song).join(' · ')}</Text>
        </View>

        <BeatGrid steps={plan.steps} />

        {/* The chips span the screen from edge to edge, as the content's padding is theirs. */}
        <View style={styles.parts}>
          <ChoiceChips
            name="Play"
            choices={parts}
            selected={maker.part}
            onSelect={maker.playPart}
            isCentered
          />
        </View>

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
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            style={[styles.playLabel, isPlaying && styles.onPlaying]}
          >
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
        <View style={styles.tune}>
          <Text style={styles.kicker}>YOUR TUNE</Text>
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {tune.status === 'kept'
              ? `Every beat plays your tune as its hook, in ${song.key}.`
              : TUNE_MESSAGES[tune.status]}
          </Text>
          <View style={styles.actions}>
            {tune.status === 'recording' ? (
              <Button label="Stop" spoken="Stop recording the tune" onPress={tune.stop} />
            ) : (
              <Button
                label={tune.status === 'kept' ? 'Whistle again' : 'Whistle a tune'}
                onPress={tune.record}
              />
            )}
            {tune.status === 'kept' && (
              <Button
                label="No tune"
                spoken="Play the beats without the tune"
                onPress={tune.clear}
              />
            )}
            {tune.status === 'no-microphone' && (
              <Button label="Open Settings" onPress={onOpenSettings} />
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            label={video.isMaking ? 'Making the video…' : 'Make a video'}
            spoken={video.isMaking ? 'Making the video' : 'Make a video for reels'}
            isDisabled={video.isMaking}
            onPress={video.make}
          />
          <Button label="Open in the studio" onPress={maker.open} />
        </View>
        {video.problem !== undefined && (
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {video.problem}
          </Text>
        )}

        <Text style={styles.footnote}>
          A beat you turn down never comes back, and the styles you like come more often. This is
          kept on this phone only, and a tune keeps only its notes, never the sound.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

/** The song's sections in the order they first play, such as intro, verse, hook and outro. */
const sectionsOf = (song: Song): string[] => [...new Set(song.arrangement)];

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
    sections: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    parts: {
      marginHorizontal: -spacing.lg,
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
    tune: {
      gap: spacing.sm,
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
