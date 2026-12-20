import { memo, useMemo, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { NOTE_NAMES, type PitchClass } from '@/domain/music/notes';
import { isScaleName, parseKey, SCALES, type ScaleName } from '@/domain/music/scales';
import type { PatternName } from '@/domain/song/ids';
import { BAR_COUNTS, type BarCount } from '@/domain/song/limits';
import { formatDuration, songSeconds } from '@/domain/song/timing';
import type { Pattern, Song } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { PanelSection as Section } from '@/features/studio/PanelSection';
import { ShareSection } from '@/features/studio/share/ShareSection';
import type { Export } from '@/features/studio/share/useExport';
import { patternColor } from '@/theme/patternColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';

import { PATTERN_MESSAGES } from './patternMessages';
import { RenameDialog, type RenameRefusal } from './RenameDialog';
const ROOT_CHOICES: readonly Choice<PitchClass>[] = NOTE_NAMES.map((name, root) => ({
  value: root,
  label: name,
}));
const SCALE_CHOICES: readonly Choice<ScaleName>[] = Object.keys(SCALES)
  .filter(isScaleName)
  .map((scale) => ({ value: scale, label: scale }));

export type SongPanelActions = {
  readonly onBars: (bars: BarCount) => void;
  readonly onRename: (patternName: PatternName, text: string) => RenameRefusal | undefined;
  readonly onDuplicate: () => void;
  readonly onDelete: (patternName: PatternName) => void;
  readonly onKey: (root: PitchClass, scale: ScaleName) => void;
  readonly onAppend: (name: PatternName) => void;
  readonly onRemove: (position: number) => void;
  readonly onMove: (from: number, to: number) => void;
};

type SongPanelProps = SongPanelActions & {
  readonly song: Song;
  /** Taking the beat out of the app: the link, the code, MIDI and WAV. */
  readonly exporting: Export;
  readonly pattern: Pattern;
};

/**
 * The song's settings, as the web studio's pattern bar and playlist: the pattern on screen (its
 * length, name, a copy, or deleting it), the key, and the arrangement, the patterns in the order
 * song mode plays them.
 */
export const SongPanel: FC<SongPanelProps> = memo(({ song, pattern, exporting, ...actions }) => {
  const styles = useStyles();
  const words = useMessages(PATTERN_MESSAGES);
  const barChoices = useMemo<readonly Choice<BarCount>[]>(
    () => BAR_COUNTS.map((bars) => ({ value: bars, label: words.bars(bars) })),
    [words],
  );
  // The pattern being renamed, held so a song playing on to another pattern does not change it.
  const [renaming, setRenaming] = useState<PatternName | undefined>(undefined);
  const key = parseKey(song.key) ?? { root: 0, scale: 'major' as const };

  return (
    <ScrollView contentContainerStyle={styles.panel}>
      <Section title={words.pattern(pattern.name)}>
        <ChoiceChips
          name={words.length}
          choices={barChoices}
          selected={pattern.bars}
          onSelect={actions.onBars}
        />
        <View style={styles.buttons}>
          <Button label={words.rename} onPress={() => setRenaming(pattern.name)} />
          <Button label={words.duplicate} onPress={actions.onDuplicate} />
          <Button
            label={words.delete}
            isDestructive
            isDisabled={song.patterns.length < 2}
            onPress={() => actions.onDelete(pattern.name)}
          />
        </View>
      </Section>

      <Section title={words.key}>
        <ChoiceChips
          name={words.keyRoot}
          choices={ROOT_CHOICES}
          selected={key.root}
          onSelect={(root) => actions.onKey(root, key.scale)}
        />
        <ChoiceChips
          name={words.scale}
          choices={SCALE_CHOICES}
          selected={key.scale}
          onSelect={(scale) => actions.onKey(key.root, scale)}
        />
      </Section>

      <Section title={words.arrangement}>
        <Arrangement song={song} {...actions} />
        <View style={styles.buttons}>
          <Button label={words.add(pattern.name)} onPress={() => actions.onAppend(pattern.name)} />
        </View>
      </Section>

      <ShareSection exporting={exporting} />

      {renaming !== undefined && (
        <RenameDialog
          current={renaming}
          fieldLabel={words.patternName}
          onRename={(text) => actions.onRename(renaming, text)}
          onClose={() => setRenaming(undefined)}
        />
      )}
    </ScrollView>
  );
});
SongPanel.displayName = 'SongPanel';

type ArrangementProps = Pick<SongPanelActions, 'onRemove' | 'onMove'> & {
  readonly song: Song;
};

/** The patterns in play order, each to move earlier or later or take out. */
const Arrangement: FC<ArrangementProps> = ({ song, onRemove, onMove }) => {
  const styles = useStyles();
  const words = useMessages(PATTERN_MESSAGES);
  const { arrangement } = song;
  if (arrangement.length === 0) {
    return <Text style={styles.hint}>{words.empty}</Text>;
  }
  const bars = arrangement.reduce(
    (total, name) => total + (song.patterns.find((pattern) => pattern.name === name)?.bars ?? 0),
    0,
  );
  return (
    <View style={styles.arrangement}>
      <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.summary}>
        {words.summary(bars, formatDuration(songSeconds(song)))}
      </Text>
      {arrangement.map((name, position) => (
        <View key={`${name}-${position}`} style={styles.entry}>
          <View style={[styles.entryChip, entryColors(indexOfName(song, name))]}>
            <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.entryName}>
              {position + 1}. {name}
            </Text>
          </View>
          <Button
            label="↑"
            spoken={words.earlier(name)}
            isDisabled={position === 0}
            onPress={() => onMove(position, position - 1)}
          />
          <Button
            label="↓"
            spoken={words.later(name)}
            isDisabled={position === arrangement.length - 1}
            onPress={() => onMove(position, position + 1)}
          />
          <Button label="×" spoken={words.takeOut(name)} onPress={() => onRemove(position)} />
        </View>
      ))}
    </View>
  );
};

const indexOfName = (song: Song, name: PatternName): number =>
  song.patterns.findIndex((pattern) => pattern.name === name);

/** An entry of the arrangement in its pattern's color, as the web studio's song chips. */
const entryColors = (index: number) => ({
  borderColor: patternColor(index, ENTRY_OUTLINE),
  backgroundColor: patternColor(index, ENTRY_TINT),
});

const ENTRY_TINT = 0.22;
const ENTRY_OUTLINE = 0.6;

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    panel: {
      gap: spacing.xl,
      paddingVertical: spacing.lg,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    arrangement: {
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
    },
    entry: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    entryChip: {
      flex: 1,
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderRadius: radius.card,
    },
    entryName: {
      ...typography.body,
      color: colors.label,
    },
    summary: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
    hint: {
      ...typography.subhead,
      paddingHorizontal: spacing.lg,
      color: colors.secondaryLabel,
    },
  }),
);
