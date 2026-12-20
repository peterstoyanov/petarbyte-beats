import { memo, useCallback, useMemo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Steps } from '@/domain/song/limits';
import { STEPS_PER_BAR, stepCount } from '@/domain/song/limits';
import type { Channel, Pattern } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import type { StepTap } from '@/features/studio/useSongEditor';
import { feelTick } from '@/platform/haptics';
import { soundColorIn } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { BEAT_ROW_GAP, ROW_HEIGHT } from './rackLayout';
import { DrumStepCell, NoteStepCell } from './StepCell';
import { drumStepLooks, noteStepLooks, type StepLook } from './stepLooks';

type ChannelStepsProps = {
  readonly channel: Channel;
  readonly pattern: Pattern;
  readonly stepWidth: number;
  /** How many steps go in a row before the next row starts. */
  readonly perRow: number;
  /** The bar shown, counted from 0. */
  readonly bar: number;
  /** Told which step was tapped, and on which channel, so the drum can be heard. */
  readonly onTapStep: (tap: StepTap, channel: Channel) => void;
};

/**
 * A channel's steps in a bar of the pattern on screen, in rows: drum hits to tap, or where
 * instrument notes lie.
 */
export const ChannelSteps: FC<ChannelStepsProps> = memo(
  ({ channel, pattern, stepWidth, perRow, bar, onTapStep }) => {
    const steps = stepCount(pattern.bars);
    const hits = channel.kind === 'drum' ? pattern.hits[channel.id] : undefined;
    const notes = channel.kind === 'instrument' ? pattern.notes[channel.id] : undefined;
    const looks = useMemo(
      () => (hits !== undefined ? drumStepLooks(hits) : noteStepLooks(notes ?? [], steps)),
      [hits, notes, steps],
    );
    const color = soundColorIn(useTheme(), channel.sound);
    const { rack } = useMessages(STUDIO_MESSAGES);
    const { id } = channel;
    const onTap = useCallback(
      (step: Steps, isLoud: boolean) => {
        feelTick();
        onTapStep({ channelId: channel.id, step, isLoud }, channel);
      },
      [channel, onTapStep],
    );
    const rows = useMemo(() => rowsOf(looks, bar * STEPS_PER_BAR, perRow), [looks, bar, perRow]);

    return (
      <View
        style={styles.rows}
        // An instrument's steps only show its notes, so they are read out as one summary.
        accessible={channel.kind === 'instrument'}
        accessibilityLabel={
          channel.kind === 'instrument' ? rack.notes(id, notes?.length ?? 0) : undefined
        }
      >
        {rows.map(({ start, looks: rowLooks }) => (
          <View key={start} style={styles.row}>
            {rowLooks.map((look, index) => {
              const step = start + index;
              return channel.kind === 'drum' ? (
                <DrumStepCell
                  key={step}
                  step={step}
                  look={look}
                  width={stepWidth}
                  color={color}
                  channelName={id}
                  onTap={onTap}
                />
              ) : (
                <NoteStepCell key={step} step={step} look={look} width={stepWidth} color={color} />
              );
            })}
          </View>
        ))}
      </View>
    );
  },
);
ChannelSteps.displayName = 'ChannelSteps';

type StepRow = { readonly start: number; readonly looks: readonly StepLook[] };

/** The bar's steps from its first, cut into rows. */
const rowsOf = (looks: readonly StepLook[], firstStep: number, perRow: number): StepRow[] =>
  Array.from({ length: Math.ceil(STEPS_PER_BAR / perRow) }, (_, row) => {
    const start = firstStep + row * perRow;
    return { start, looks: looks.slice(start, start + perRow) };
  });

const styles = StyleSheet.create({
  rows: {
    gap: BEAT_ROW_GAP,
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
  },
});
