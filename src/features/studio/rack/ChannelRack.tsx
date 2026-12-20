import { memo, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import type { Channel, Pattern } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { BarPicker, useShownBar } from '@/features/studio/BarPicker';
import { useStageWidth } from '@/features/studio/StageWidth';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import type { StepTap } from '@/features/studio/useSongEditor';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { ChannelLabel } from './ChannelLabel';
import { ChannelSteps } from './ChannelSteps';
import { BEAT_ROW_GAP, beatGrid, ROW_HEIGHT } from './rackLayout';

const PLAYHEAD_BORDER_WIDTH = 1;
/** How much the playing step is tinted, as the web studio's 20% mix. */
const PLAYHEAD_OPACITY = 0.2;

type ChannelRackProps = {
  readonly channels: readonly Channel[];
  readonly pattern: Pattern;
  readonly playhead: PlayingStep | undefined;
  /** The channel whose line of code shows under the beat. */
  readonly focusedId?: ChannelId | undefined;
  readonly onTapStep: (tap: StepTap, channel: Channel) => void;
  readonly onToggleMute: (channelId: ChannelId) => void;
  readonly onToggleSolo: (channelId: ChannelId) => void;
  readonly onTapName: (channel: Channel) => void;
  readonly onOpenSettings: (channelId: ChannelId) => void;
  readonly onAddChannel: () => void;
};

/**
 * The beat: every channel with its light and name above its steps in a bar of the pattern on
 * screen, in rows as wide as the screen allows, so the whole bar is in view without scrolling
 * sideways. A longer pattern shows one bar at a time: the one picked, or while it plays, the one
 * playing, until another is picked. The step playing lights up.
 */
export const ChannelRack: FC<ChannelRackProps> = ({
  channels,
  pattern,
  playhead,
  focusedId,
  onTapStep,
  onToggleMute,
  onToggleSolo,
  onTapName,
  onOpenSettings,
  onAddChannel,
}) => {
  const styles = useStyles();
  const { rack } = useMessages(STUDIO_MESSAGES);
  const stageWidth = useStageWidth();
  const { perRow, stepWidth } = beatGrid(stageWidth);
  const playingStep = playhead?.patternName === pattern.name ? playhead.step : undefined;
  const bar = useShownBar(pattern, playingStep);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <BarPicker bars={pattern.bars} bar={bar} />
      {channels.map((channel) => (
        <View key={channel.id} style={styles.lane}>
          <ChannelLabel
            channel={channel}
            isFocused={channel.id === focusedId}
            onToggleMute={onToggleMute}
            onToggleSolo={onToggleSolo}
            onTapName={onTapName}
            onOpenSettings={onOpenSettings}
          />
          <View>
            <ChannelSteps
              channel={channel}
              pattern={pattern}
              stepWidth={stepWidth}
              perRow={perRow}
              bar={bar.shown}
              onTapStep={onTapStep}
            />
            {playingStep !== undefined && Math.floor(playingStep / STEPS_PER_BAR) === bar.shown && (
              <PlayingMark
                step={playingStep % STEPS_PER_BAR}
                perRow={perRow}
                stepWidth={stepWidth}
              />
            )}
          </View>
        </View>
      ))}
      <View style={styles.footer}>
        <Button label={rack.addChannel} onPress={onAddChannel} />
      </View>
      {/* A phone has no hover titles, where the web tells of its long presses, so they are told here. */}
      <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.hint}>
        {rack.hint}
      </Text>
    </ScrollView>
  );
};

type PlayingMarkProps = {
  readonly step: number;
  readonly perRow: number;
  readonly stepWidth: number;
};

/**
 * The frame over the step playing, counted within its bar, drawn over the steps so they need not
 * redraw as it moves.
 */
const PlayingMark: FC<PlayingMarkProps> = memo(({ step, perRow, stepWidth }) => {
  const styles = useStyles();
  const row = Math.floor(step / perRow);
  return (
    <View
      pointerEvents="none"
      testID="playhead"
      style={[
        styles.playhead,
        {
          left: (step % perRow) * stepWidth,
          top: row * (ROW_HEIGHT + BEAT_ROW_GAP),
          width: stepWidth,
        },
      ]}
    >
      <View style={[StyleSheet.absoluteFill, styles.playheadTint]} />
    </View>
  );
});
PlayingMark.displayName = 'PlayingMark';

const useStyles = themedStyles(({ colors, radius, typography }: Theme) =>
  StyleSheet.create({
    content: {
      gap: spacing.md,
      padding: spacing.lg,
    },
    lane: {
      gap: spacing.xs,
    },
    footer: {
      flexDirection: 'row',
    },
    hint: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    playhead: {
      position: 'absolute',
      height: ROW_HEIGHT,
      borderRadius: radius.step,
      borderCurve: 'continuous',
      borderWidth: PLAYHEAD_BORDER_WIDTH,
      borderColor: colors.accent,
      overflow: 'hidden',
    },
    playheadTint: {
      backgroundColor: colors.accent,
      opacity: PLAYHEAD_OPACITY,
    },
  }),
);
