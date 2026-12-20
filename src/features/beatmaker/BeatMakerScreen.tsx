import type { FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDuration, songSeconds } from '@/domain/song/timing';
import type { Song } from '@/domain/song/types';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE, HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { BeatGrid } from './BeatGrid';
import { BEAT_MAKER_MESSAGES } from './beatMakerMessages';
import { beatDetails, beatKeyIn, beatName } from './beatName';
import type { BeatMaker, BeatPart } from './useBeatMaker';
import type { VideoExport } from './useVideoExport';

const PLAY_BUTTON_SIZE = 112;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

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
  const words = useMessages(BEAT_MAKER_MESSAGES);
  const { locale } = useLanguage();
  const { beat, isPlaying, tune } = maker;

  if (beat === undefined) {
    return (
      <SafeAreaView edges={['bottom']} style={[styles.screen, styles.content]}>
        <Text style={styles.message}>{words.making}</Text>
      </SafeAreaView>
    );
  }

  const { plan, song } = beat;
  const name = beatName(plan.recipe, locale);
  const key = beatKeyIn(song.key, locale);
  const parts: readonly Choice<BeatPart>[] = [
    { value: 'hook', label: words.hook },
    { value: 'song', label: words.wholeSong(formatDuration(songSeconds(song))) },
  ];
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <View style={styles.about}>
          <Text style={styles.kicker}>{words.beat(beat.number).toUpperCase()}</Text>
          <Text
            maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
            accessibilityRole="header"
            style={styles.title}
          >
            {name.title}
          </Text>
          <Text style={styles.detail}>
            {beatDetails(name, [`${song.bpm} BPM`, words.swing(song.swing), key])}
          </Text>
          <Text style={styles.sections}>{sectionsOf(song).join(' · ')}</Text>
        </View>

        <BeatGrid steps={plan.steps} />

        {/* The chips span the screen from edge to edge, as the content's padding is theirs. */}
        <View style={styles.parts}>
          <ChoiceChips
            name={words.play}
            choices={parts}
            selected={maker.part}
            onSelect={maker.playPart}
            isCentered
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? words.stop : words.play}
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
          <Button label={words.again} spoken={words.againSpoken} onPress={maker.again} />
          <Button label={words.skip} spoken={words.skipSpoken} onPress={maker.skip} />
          <Button
            label={beat.isLiked ? words.liked : words.like}
            spoken={beat.isLiked ? words.likedSpoken : words.like}
            onPress={maker.toggleLike}
          />
        </View>
        <View style={styles.tune}>
          <Text style={styles.kicker}>{words.yourTune.toUpperCase()}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {tune.status === 'kept' ? words.tuneKept(key) : words.tunes[tune.status]}
          </Text>
          <View style={styles.actions}>
            {tune.status === 'recording' ? (
              <Button label={words.stop} spoken={words.stopTune} onPress={tune.stop} />
            ) : (
              <Button
                label={tune.status === 'kept' ? words.whistleAgain : words.whistle}
                onPress={tune.record}
              />
            )}
            {tune.status === 'kept' && (
              <Button label={words.noTune} spoken={words.noTuneSpoken} onPress={tune.clear} />
            )}
            {tune.status === 'no-microphone' && (
              <Button label={words.openSettings} onPress={onOpenSettings} />
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            label={video.isMaking ? words.makingVideo : words.makeVideo}
            spoken={video.isMaking ? words.makingVideoSpoken : words.makeVideoSpoken}
            isDisabled={video.isMaking}
            onPress={video.make}
          />
          <Button label={words.openInStudio} onPress={maker.open} />
        </View>
        {video.problem !== undefined && (
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {video.problem}
          </Text>
        )}

        <Text style={styles.footnote}>{words.footnote}</Text>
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
