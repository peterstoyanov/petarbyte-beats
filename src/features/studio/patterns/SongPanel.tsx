import { memo, useState, type FC, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { NOTE_NAMES, type PitchClass } from '@/domain/music/notes';
import { isScaleName, parseKey, SCALES, type ScaleName } from '@/domain/music/scales';
import type { PatternName } from '@/domain/song/ids';
import { BAR_COUNTS, type BarCount } from '@/domain/song/limits';
import { formatDuration, songSeconds } from '@/domain/song/timing';
import type { Pattern, Song } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

import { ChoiceChips, type Choice } from '../ChoiceChips';
import { RenameDialog, type RenameRefusal } from './RenameDialog';

const BAR_CHOICES: readonly Choice<BarCount>[] = BAR_COUNTS.map((bars) => ({
  value: bars,
  label: bars === 1 ? '1 bar' : `${bars} bars`,
}));
const ROOT_CHOICES: readonly Choice<PitchClass>[] = NOTE_NAMES.map((name, root) => ({
  value: root,
  label: name,
}));
const SCALE_CHOICES: readonly Choice<ScaleName>[] = Object.keys(SCALES)
  .filter(isScaleName)
  .map((scale) => ({ value: scale, label: scale }));
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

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
  readonly pattern: Pattern;
};

/**
 * The song's settings, as the web studio's pattern bar and playlist: the pattern on screen (its
 * length, name, a copy, or deleting it), the key, and the arrangement, the patterns in the order
 * song mode plays them.
 */
export const SongPanel: FC<SongPanelProps> = memo(({ song, pattern, ...actions }) => {
  // The pattern being renamed, held so a song playing on to another pattern does not change it.
  const [renaming, setRenaming] = useState<PatternName | undefined>(undefined);
  const key = parseKey(song.key) ?? { root: 0, scale: 'major' as const };

  return (
    <ScrollView contentContainerStyle={styles.panel}>
      <Section title={`Pattern ${pattern.name}`}>
        <ChoiceChips
          name="Length"
          choices={BAR_CHOICES}
          selected={pattern.bars}
          onSelect={actions.onBars}
        />
        <View style={styles.buttons}>
          <PanelButton label="Rename" onPress={() => setRenaming(pattern.name)} />
          <PanelButton label="Duplicate" onPress={actions.onDuplicate} />
          <PanelButton
            label="Delete"
            isDisabled={song.patterns.length < 2}
            onPress={() => actions.onDelete(pattern.name)}
          />
        </View>
      </Section>

      <Section title="Key">
        <ChoiceChips
          name="Key root"
          choices={ROOT_CHOICES}
          selected={key.root}
          onSelect={(root) => actions.onKey(root, key.scale)}
        />
        <ChoiceChips
          name="Scale"
          choices={SCALE_CHOICES}
          selected={key.scale}
          onSelect={(scale) => actions.onKey(key.root, scale)}
        />
      </Section>

      <Section title="Arrangement">
        <Arrangement song={song} {...actions} />
        <View style={styles.buttons}>
          <PanelButton
            label={`Add ${pattern.name}`}
            onPress={() => actions.onAppend(pattern.name)}
          />
        </View>
      </Section>

      {renaming !== undefined && (
        <RenameDialog
          current={renaming}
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
  const { arrangement } = song;
  if (arrangement.length === 0) {
    return (
      <Text style={styles.hint}>
        Empty: song mode plays the pattern you edit. Add patterns in the order they should play.
      </Text>
    );
  }
  const bars = arrangement.reduce(
    (total, name) => total + (song.patterns.find((pattern) => pattern.name === name)?.bars ?? 0),
    0,
  );
  return (
    <View style={styles.arrangement}>
      <Text style={styles.summary}>
        {bars} bars, {formatDuration(songSeconds(song))}
      </Text>
      {arrangement.map((name, position) => (
        <View key={`${name}-${position}`} style={styles.entry}>
          <Text style={styles.entryName}>
            {position + 1}. {name}
          </Text>
          <PanelButton
            label="↑"
            spoken={`Play ${name} earlier`}
            isDisabled={position === 0}
            onPress={() => onMove(position, position - 1)}
          />
          <PanelButton
            label="↓"
            spoken={`Play ${name} later`}
            isDisabled={position === arrangement.length - 1}
            onPress={() => onMove(position, position + 1)}
          />
          <PanelButton
            label="×"
            spoken={`Take ${name} out of the arrangement`}
            onPress={() => onRemove(position)}
          />
        </View>
      ))}
    </View>
  );
};

type SectionProps = {
  readonly title: string;
  readonly children: ReactNode;
};

const Section: FC<SectionProps> = ({ title, children }) => {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
};

type PanelButtonProps = {
  readonly label: string;
  /** What screen readers say, when the label is a symbol. */
  readonly spoken?: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
};

const PanelButton: FC<PanelButtonProps> = ({ label, spoken, isDisabled = false, onPress }) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={[styles.buttonLabel, isDisabled && styles.disabled]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  panel: {
    gap: spacing.xl,
    paddingVertical: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  title: {
    ...typography.footnote,
    paddingHorizontal: spacing.lg,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    color: colors.secondaryLabel,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  button: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.tab,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  buttonLabel: {
    ...typography.subhead,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
  },
  disabled: {
    color: colors.secondaryLabel,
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
  entryName: {
    ...typography.body,
    flex: 1,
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
});
