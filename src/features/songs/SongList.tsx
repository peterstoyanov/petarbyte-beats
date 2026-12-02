import { useCallback, type FC } from 'react';
import { SectionList, StyleSheet, Text, type SectionListRenderItem } from 'react-native';

import { PRESET_GROUPS, presetsIn, type Preset } from '@/presets/catalog';
import { spacing } from '@/theme/spacing';

import { useDraftState } from '@/features/draft/DraftProvider';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { AboutRow } from './AboutRow';
import { DraftRow } from './DraftRow';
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
  /** Opens the song being worked on, shown first when there is one. */
  readonly onOpenDraft: () => void;
  /** Opens what the app is and the credits for its sounds. */
  readonly onOpenAbout: () => void;
};

/**
 * The built-in songs in the sections of the web studio's menu: open one in the studio, or play it
 * here first. Opening a song stops the one playing here.
 */
export const SongList: FC<SongListProps> = ({ onOpen, onOpenDraft, onOpenAbout }) => {
  const styles = useStyles();
  const { playingId, notice, play, stop } = useSongPlayback();
  const draft = useDraftState();
  const hasDraft = draft.status === 'ready' && draft.code !== undefined;

  const open = useCallback(
    (preset: Preset) => {
      // Stopping only what plays keeps the audio off until something is heard.
      if (playingId !== undefined) stop();
      onOpen(preset);
    },
    [playingId, stop, onOpen],
  );

  const openDraft = useCallback(() => {
    if (playingId !== undefined) stop();
    onOpenDraft();
  }, [playingId, stop, onOpenDraft]);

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
      ListHeaderComponent={
        <>
          {notice !== undefined && <Notice text={notice} />}
          {hasDraft && <DraftRow onOpen={openDraft} />}
        </>
      }
      ListFooterComponent={<AboutRow onOpen={onOpenAbout} />}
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
