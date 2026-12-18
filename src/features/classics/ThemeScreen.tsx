import { useCallback, useMemo, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { type ClassicTheme, workTitle } from '@/domain/classics/classics';
import { writtenOf } from '@/domain/classics/keyGame';
import { keyName, spokenKeyName } from '@/domain/classics/keySignature';
import { starsOf, type Star } from '@/domain/classics/progress';
import { COMPOSERS } from '@/domain/classics/themes';
import { layOutStaff } from '@/domain/notation/staffLayout';
import { soundLabel } from '@/domain/sounds/catalog';
import { feelPress } from '@/platform/haptics';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { useClassicsProgress } from './ClassicsProvider';
import { CodePractice } from './CodePractice';
import { KeysPractice } from './KeysPractice';
import { Staff } from './Staff';
import { Stars } from './Stars';
import { useThemePlayback } from './useThemePlayback';

/** The four ways to learn a theme, each with the star it earns. */
const MODES: readonly Choice<Star>[] = [
  { value: 'listen', label: 'Listen' },
  { value: 'play', label: 'Play' },
  { value: 'read', label: 'Read' },
  { value: 'code', label: 'Code' },
];

const MODE_HINTS = {
  listen: 'Hear it to the end and follow the notes as they light up.',
  play: 'The next key glows. Play the theme note by note.',
  read: 'No glow this time. Read the lit note on the staff and find its key.',
  code: 'The same notes as the studio writes them. Read each one off the staff to fill the gaps.',
} as const satisfies Record<Star, string>;

type ThemeScreenProps = {
  readonly theme: ClassicTheme;
  readonly onOpenInStudio: (theme: ClassicTheme) => void;
};

/**
 * One theme to learn four ways: hear it, play it with the keys glowing, play it from the staff,
 * and fill in its code. Each earns a star. Its story is told under it, and it opens in the studio
 * as a song to change.
 */
export const ThemeScreen: FC<ThemeScreenProps> = ({ theme, onOpenInStudio }) => {
  const styles = useStyles();
  const { progress, earn } = useClassicsProgress();
  const [mode, setMode] = useState<Star>('listen');
  const [practiced, setPracticed] = useState<number | undefined>(undefined);
  const [codeSeed, setCodeSeed] = useState(() => Date.now());
  const composer = COMPOSERS[theme.composer];

  const finishListening = useCallback(() => earn(theme, 'listen'), [earn, theme]);
  const playback = useThemePlayback({ theme, onFinish: finishListening });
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
    onOpenInStudio(theme);
  }, [playback, onOpenInStudio, theme]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.screen}
    >
      <View style={styles.header}>
        <Text style={styles.composer}>
          {composer.name} · {composer.born}–{composer.died}
        </Text>
        <Text accessibilityRole="header" style={styles.title}>
          {workTitle(theme)}
        </Text>
        <Text style={styles.detail}>
          {theme.movement} · {theme.year}
        </Text>
        <Text style={styles.detail}>
          {keyName(theme.key)} · {soundLabel(theme.instrument)} · {Math.round(theme.seconds)} s
        </Text>
        <Stars earned={starsOf(progress, theme)} size={20} />
      </View>
      <Staff
        layout={layout}
        lit={lit}
        spoken={`The theme on a staff, in ${spokenKeyName(theme.key)}, ${theme.time[0]} ${theme.time[1]} time, ${theme.sounding.length} notes`}
      />
      <View style={styles.modes}>
        <ChoiceChips name="Way to learn" choices={MODES} selected={mode} onSelect={choose} />
      </View>
      <Text style={styles.hint}>{MODE_HINTS[mode]}</Text>
      {mode === 'listen' && (
        <View style={styles.listen}>
          <Button
            label={playback.isPlaying ? 'Stop' : 'Listen'}
            spoken={playback.isPlaying ? 'Stop the theme' : 'Listen to the theme'}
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
        <Text style={styles.storyLabel}>The story</Text>
        <Text selectable style={styles.storyText}>
          {theme.story}
        </Text>
      </View>
      <View style={styles.studio}>
        <Button label="Open it in the studio" onPress={openInStudio} />
        <Text style={styles.detail}>Change the notes, add drums, make it yours.</Text>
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
