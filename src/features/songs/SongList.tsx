import { useCallback, type FC } from 'react';
import { SectionList, StyleSheet, Text, type SectionListRenderItem } from 'react-native';

import { PRESET_GROUPS, presetsIn, type Preset } from '@/presets/catalog';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { SongRow } from './SongRow';
import { useSongPlayback } from './useSongPlayback';

type SongSection = {
  readonly title: string;
  readonly data: readonly Preset[];
};

/** The built-in songs are fixed, so their sections are worked out once. */
const SECTIONS: readonly SongSection[] = PRESET_GROUPS.map((group) => ({
  title: group.label,
  data: presetsIn(group.id),
}));

type SongListProps = {
  /** Opens a song in the studio. */
  readonly onOpen: (preset: Preset) => void;
};

/**
 * The built-in songs in the sections of the web studio's menu: open one in the studio, or play it
 * here first. Opening a song stops the one playing here.
 */
export const SongList: FC<SongListProps> = ({ onOpen }) => {
  const styles = useStyles();
  const { playingId, notice, play, stop } = useSongPlayback();

  const open = useCallback(
    (preset: Preset) => {
      // Stopping only what plays keeps the audio off until something is heard.
      if (playingId !== undefined) stop();
      onOpen(preset);
    },
    [playingId, stop, onOpen],
  );

  const renderSong: SectionListRenderItem<Preset, SongSection> = useCallback(
    ({ item }) => {
      return (
        <SongRow
          preset={item}
          isPlaying={item.id === playingId}
          onOpen={open}
          onPlay={play}
          onStop={stop}
        />
      );
    },
    [playingId, open, play, stop],
  );

  return (
    <SectionList
      sections={SECTIONS}
      keyExtractor={presetKey}
      renderItem={renderSong}
      renderSectionHeader={renderSectionTitle}
      ListHeaderComponent={notice === undefined ? undefined : <Notice text={notice} />}
      stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.list}
    />
  );
};

const presetKey = (preset: Preset): string => preset.id;

const renderSectionTitle = ({ section }: { section: SongSection }) => {
  return <SectionTitle title={section.title} />;
};

type SectionTitleProps = {
  readonly title: string;
};

const SectionTitle: FC<SectionTitleProps> = ({ title }) => {
  const styles = useStyles();
  return (
    <Text accessibilityRole="header" style={styles.sectionTitle}>
      {title}
    </Text>
  );
};

type NoticeProps = {
  readonly text: string;
};

/** A message about playback, read out by screen readers as soon as it appears. */
const Notice: FC<NoticeProps> = ({ text }) => {
  const styles = useStyles();
  return (
    <Text
      selectable
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.notice}
    >
      {text}
    </Text>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    list: {
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    sectionTitle: {
      ...typography.footnote,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xs,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    notice: {
      ...typography.subhead,
      color: colors.label,
    },
  }),
);
