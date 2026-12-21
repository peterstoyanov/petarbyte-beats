import { useCallback, useMemo, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { type ClassicTheme, workTitle } from '@/domain/classics/classics';
import { writtenOf } from '@/domain/classics/keyGame';
import { STARS, starsOf, type Star } from '@/domain/classics/progress';
import { COMPOSERS } from '@/domain/classics/themes';
import { composerName, keyTitleIn, storyIn } from '@/domain/classics/themeWords';
import { layOutStaff } from '@/domain/notation/staffLayout';
import type { InstrumentId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import { InstrumentChoice } from '@/features/instrument/InstrumentChoice';
import { useLanguage } from '@/features/language/LanguageProvider';
import { PLAY_ALONG_MESSAGES } from '@/features/playAlong/playAlongMessages';
import { feelPress } from '@/platform/haptics';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips } from '@/ui/ChoiceChips';

import { CLASSICS_MESSAGES } from './classicsMessages';
import { useClassicsProgress } from './ClassicsProvider';
import { CodePractice } from './CodePractice';
import { KeysPractice } from './KeysPractice';
import { Staff } from './Staff';
import { Stars } from './Stars';
import { useThemePlayback } from './useThemePlayback';

type ThemeScreenProps = {
  readonly theme: ClassicTheme;
  /** Opens the theme in the studio, on the instrument it is heard on here. */
  readonly onOpenInStudio: (theme: ClassicTheme, instrument: InstrumentId) => void;
  /** Opens the theme in Play along, its notes falling to the keys. */
  readonly onPlayAlong: (theme: ClassicTheme) => void;
};

/**
 * One theme to learn four ways: hear it, play it with the keys glowing, play it from the staff,
 * and fill in its code. Each earns a star. Its story is told under it, and it opens in the studio
 * as a song to change.
 */
export const ThemeScreen: FC<ThemeScreenProps> = ({ theme, onOpenInStudio, onPlayAlong }) => {
  const styles = useStyles();
  const { progress, earn } = useClassicsProgress();
  const [mode, setMode] = useState<Star>('listen');
  const [practiced, setPracticed] = useState<number | undefined>(undefined);
  const [codeSeed, setCodeSeed] = useState(() => Date.now());
  const [instrument, setInstrument] = useState<InstrumentId>(theme.instrument);
  const { locale } = useLanguage();
  const words = CLASSICS_MESSAGES[locale].theme;
  const alongWords = PLAY_ALONG_MESSAGES[locale];
  const modes = useMemo(
    () => STARS.map((value) => ({ value, label: CLASSICS_MESSAGES[locale].theme.modes[value] })),
    [locale],
  );
  const composer = COMPOSERS[theme.composer];
  const key = keyTitleIn(theme.key, locale);

  const finishListening = useCallback(() => earn(theme, 'listen'), [earn, theme]);
  const playback = useThemePlayback({ theme, instrument, onFinish: finishListening });
  const { hear } = playback;
  const pickInstrument = useCallback(
    (picked: InstrumentId) => {
      playback.stop();
      setInstrument(picked);
    },
    [playback],
  );
  const hearInstrument = useCallback(
    (heard: InstrumentId) => {
      // The first note of the theme on the instrument tried, as it would sound.
      const first = theme.sounding[0];
      if (first !== undefined) hear(first.midi, heard);
    },
    [hear, theme],
  );
  const layout = useMemo(
    () =>
      layOutStaff({
        melody: theme.melody,
        time: theme.time,
        key: theme.key,
        pickupTicks: theme.pickupTicks,
      }),
    [theme],
  );
  const lit = useMemo(
    () => writtenOf(theme, mode === 'listen' ? playback.soundingIndex : practiced),
    [theme, mode, playback.soundingIndex, practiced],
  );

  const choose = useCallback(
    (next: Star) => {
      playback.stop();
      setPracticed(undefined);
      if (next === 'code') setCodeSeed(Date.now());
      setMode(next);
    },
    [playback],
  );
  const toggleListening = useCallback(() => {
    feelPress();
    if (playback.isPlaying) playback.stop();
    else playback.play();
  }, [playback]);
  const earnPlay = useCallback(() => earn(theme, 'play'), [earn, theme]);
  const earnRead = useCallback(() => earn(theme, 'read'), [earn, theme]);
  const earnCode = useCallback(() => earn(theme, 'code'), [earn, theme]);
  const openInStudio = useCallback(() => {
    playback.stop();
    onOpenInStudio(theme, instrument);
  }, [playback, onOpenInStudio, theme, instrument]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.screen}
    >
      <View style={styles.header}>
        <Text style={styles.composer}>
          {composerName(theme.composer, locale)} · {composer.born}–{composer.died}
        </Text>
        <Text accessibilityRole="header" style={styles.title}>
          {workTitle(theme, locale)}
        </Text>
        <Text style={styles.detail}>
          {theme.movement} · {theme.year}
        </Text>
        <Text style={styles.detail}>
          {key} · {words.seconds(Math.round(theme.seconds))}
        </Text>
        <Stars earned={starsOf(progress, theme)} size={20} />
      </View>
      <View style={styles.instrument}>
        <InstrumentChoice
          name={soundLabelIn(instrument, locale)}
          selected={instrument}
          onPick={pickInstrument}
          onHear={hearInstrument}
        />
      </View>
      <Staff
        layout={layout}
        lit={lit}
        spoken={words.staffSpoken(key, theme.time[0], theme.time[1], theme.sounding.length)}
      />
      <View style={styles.modes}>
        <ChoiceChips name={words.modesName} choices={modes} selected={mode} onSelect={choose} />
      </View>
      <Text style={styles.hint}>{words.hints[mode]}</Text>
      {mode === 'listen' && (
        <View style={styles.listen}>
          <Button
            label={playback.isPlaying ? words.stop : words.listen}
            spoken={playback.isPlaying ? words.stopSpoken : words.listenSpoken}
            isProminent
            onPress={toggleListening}
          />
        </View>
      )}
      {(mode === 'play' || mode === 'read') && (
        <KeysPractice
          key={mode}
          theme={theme}
          isGuided={mode === 'play'}
          onHear={playback.hear}
          onNext={setPracticed}
          onEarn={mode === 'play' ? earnPlay : earnRead}
        />
      )}
      {mode === 'code' && (
        <CodePractice
          key={codeSeed}
          theme={theme}
          seed={codeSeed}
          onHear={playback.hear}
          onNext={setPracticed}
          onEarn={earnCode}
        />
      )}
      <View style={styles.story}>
        <Text style={styles.storyLabel}>{words.story}</Text>
        <Text selectable style={styles.storyText}>
          {storyIn(theme, locale)}
        </Text>
      </View>
      <View style={styles.studio}>
        <Button
          label={alongWords.entry}
          onPress={() => {
            playback.stop();
            onPlayAlong(theme);
          }}
        />
        <Button label={words.openInStudio} onPress={openInStudio} />
        <Text style={styles.detail}>{words.studioAbout}</Text>
      </View>
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis }: Theme) =>
  StyleSheet.create({
    screen: {
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      paddingVertical: spacing.lg,
      gap: spacing.lg,
    },
    header: {
      paddingHorizontal: spacing.lg,
      gap: spacing.xs,
    },
    composer: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.accent,
    },
    title: {
      ...typography.body,
      ...emphasis,
      fontSize: 24,
      color: colors.label,
    },
    detail: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    modes: {
      marginTop: -spacing.xs,
    },
    hint: {
      ...typography.subhead,
      paddingHorizontal: spacing.lg,
      color: colors.label,
    },
    listen: {
      paddingHorizontal: spacing.lg,
    },
    instrument: {
      paddingHorizontal: spacing.lg,
    },
    story: {
      ...surfaces.panel,
      marginHorizontal: spacing.lg,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    storyLabel: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    storyText: {
      ...typography.body,
      color: colors.label,
    },
    studio: {
      paddingHorizontal: spacing.lg,
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
  }),
);
