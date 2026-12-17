import { memo, useState, type FC } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import type { Channel, Pattern } from '@/domain/song/types';
import { ChoiceChips, type Choice } from '@/features/studio/ChoiceChips';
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
  const { width: windowWidth } = useWindowDimensions();
  const { perRow, stepWidth } = beatGrid(windowWidth);
  const playingStep = playhead?.patternName === pattern.name ? playhead.step : undefined;
  const bar = useShownBar(pattern, playingStep);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {pattern.bars > 1 && (
        <ChoiceChips
          name="Bar"
          choices={barChoices(pattern.bars)}
          selected={bar.shown}
          onSelect={bar.pick}
        />
      )}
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
        <Button label="Add channel" onPress={onAddChannel} />
      </View>
      <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.hint}>
        {RACK_HINT}
      </Text>
    </ScrollView>
  );
};

type ShownBar = {
  /** Counted from 0. */
  readonly shown: number;
  readonly pick: (bar: number) => void;
};

/**
 * The bar the beat shows: the one picked last, and while the pattern plays, the bar playing, so the
 * beat follows the music. A bar picked while it plays holds until the pattern stops. Another
 * pattern opens on its first bar.
 */
const useShownBar = (pattern: Pattern, playingStep: number | undefined): ShownBar => {
  const [picked, setPicked] = useState({ pattern: pattern.name, bar: 0 });
  const [isHeld, setHeld] = useState(false);
  // Another pattern opens on its first bar.
  const pickedBar = picked.pattern === pattern.name ? picked.bar : 0;
  const playingBar =
    playingStep === undefined ? undefined : Math.floor(playingStep / STEPS_PER_BAR);
  if (playingBar === undefined && isHeld) setHeld(false);
  if (playingBar !== undefined && !isHeld && playingBar !== pickedBar) {
    setPicked({ pattern: pattern.name, bar: playingBar });
  }
  const pick = (bar: number) => {
    setPicked({ pattern: pattern.name, bar });
    if (playingBar !== undefined) setHeld(true);
  };
  return { shown: Math.min(pickedBar, pattern.bars - 1), pick };
};

const barChoices = (bars: number): Choice<number>[] =>
  Array.from({ length: bars }, (_, bar) => ({ value: bar, label: `Bar ${bar + 1}` }));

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

/** A phone has no hover titles, where the web tells of its long presses, so they are told here. */
const RACK_HINT =
  "Tap a step to add a hit; hold it for a loud one. Tap a drum's name to hear it, an instrument's to draw its notes; hold a name for its settings. Hold a mute light to solo.";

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
