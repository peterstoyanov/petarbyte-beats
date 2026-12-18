import { useCallback, useMemo, useState, type FC } from 'react';
import { SectionList, StyleSheet, Text, View, type SectionListRenderItem } from 'react-native';

import type { SongRecipe } from '@/domain/composer/composeSong';
import { PRESET_GROUPS, presetsIn, type Preset, type PresetGroupId } from '@/presets/catalog';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { SongRow } from './SongRow';
import { useSongPlayback } from './useSongPlayback';

type SongSection = {
  readonly id: PresetGroupId;
  readonly title: string;
  readonly data: readonly Preset[];
};

/** The built-in songs are fixed, so their sections are worked out once. */
const SECTIONS: readonly SongSection[] = PRESET_GROUPS.map((group) => ({
  id: group.id,
  title: group.label,
  data: presetsIn(group.id),
}));

/** A shelf of the list to show on its own, or every shelf. */
type Shelf = PresetGroupId | 'all';

const SHELVES: readonly Choice<Shelf>[] = [
  { value: 'all', label: 'All' },
  ...PRESET_GROUPS.map((group) => ({ value: group.id, label: group.short })),
];

type SongListProps = {
  /** Opens a song in the studio. */
  readonly onOpen: (preset: Preset) => void;
  /** Hears a composed song with the person's own sounds. */
  readonly onMakeWithMySounds: (recipe: SongRecipe) => void;
};

/**
 * The built-in songs in the sections of the web studio's menu, all of them or one shelf: open one
 * in the studio, or play it here first. Opening a song stops the one playing here.
 */
export const SongList: FC<SongListProps> = ({ onOpen, onMakeWithMySounds }) => {
  const styles = useStyles();
  const { playingId, notice, play, stop } = useSongPlayback();
  const [shelf, setShelf] = useState<Shelf>('all');
  const sections = useMemo(
    () => (shelf === 'all' ? SECTIONS : SECTIONS.filter((section) => section.id === shelf)),
    [shelf],
  );

  const open = useCallback(
    (preset: Preset) => {
      // Stopping only what plays keeps the audio off until something is heard.
      if (playingId !== undefined) stop();
      onOpen(preset);
    },
    [playingId, stop, onOpen],
  );

  const makeWithMySounds = useCallback(
    (recipe: SongRecipe) => {
      stop();
      onMakeWithMySounds(recipe);
    },
    [stop, onMakeWithMySounds],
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
          onMakeWithMySounds={makeWithMySounds}
        />
      );
    },
    [playingId, open, play, stop, makeWithMySounds],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={presetKey}
      renderItem={renderSong}
      renderSectionHeader={renderSectionTitle}
      ListHeaderComponent={
        <>
          {/* The chips scroll from edge to edge, and start in line with the songs. */}
          <View style={styles.shelves}>
            <ChoiceChips name="Shelf" choices={SHELVES} selected={shelf} onSelect={setShelf} />
          </View>
          {notice === undefined ? null : <Notice text={notice} />}
        </>
      }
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
    shelves: {
      marginHorizontal: -spacing.lg,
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
