import { type FC } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { stepCount } from '@/domain/song/limits';
import type { Channel, Pattern } from '@/domain/song/types';
import type { StepTap } from '@/features/studio/useSongEditor';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { ChannelLabel } from './ChannelLabel';
import { ChannelSteps } from './ChannelSteps';
import { stepWidth as stepWidthFor } from './rackLayout';
import { useFollowPlayhead } from './useFollowPlayhead';

const PLAYHEAD_BORDER_WIDTH = 1;
/** How much the playing step's column is tinted, as the web studio's 20% mix. */
const PLAYHEAD_OPACITY = 0.2;

type ChannelRackProps = {
  readonly channels: readonly Channel[];
  readonly pattern: Pattern;
  readonly playhead: PlayingStep | undefined;
  readonly onTapStep: (tap: StepTap, channel: Channel) => void;
  readonly onToggleMute: (channelId: ChannelId) => void;
  readonly onToggleSolo: (channelId: ChannelId) => void;
  readonly onTapName: (channel: Channel) => void;
  readonly onOpenSettings: (channelId: ChannelId) => void;
  readonly onAddChannel: () => void;
};

/**
 * The channel rack: a row per channel with its light, its name and its steps in the pattern on
 * screen. The names stay put while long patterns scroll sideways, and the step playing lights up.
 */
export const ChannelRack: FC<ChannelRackProps> = ({
  channels,
  pattern,
  playhead,
  onTapStep,
  onToggleMute,
  onToggleSolo,
  onTapName,
  onOpenSettings,
  onAddChannel,
}) => {
  const styles = useStyles();
  const { width: windowWidth } = useWindowDimensions();
  const steps = stepCount(pattern.bars);
  const stepWidth = stepWidthFor(windowWidth, steps);
  const playingStep = playhead?.patternName === pattern.name ? playhead.step : undefined;
  const {
    scrollerRef,
    onScroll,
    onLayout,
    onScrollBeginDrag,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
  } = useFollowPlayhead({
    step: playingStep,
    stepWidth,
  });

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <View style={styles.rack}>
        <View>
          {channels.map((channel) => (
            <ChannelLabel
              key={channel.id}
              channel={channel}
              onToggleMute={onToggleMute}
              onToggleSolo={onToggleSolo}
              onTapName={onTapName}
              onOpenSettings={onOpenSettings}
            />
          ))}
        </View>
        <ScrollView
          horizontal
          ref={scrollerRef}
          onScroll={onScroll}
          onLayout={onLayout}
          onScrollBeginDrag={onScrollBeginDrag}
          onScrollEndDrag={onScrollEndDrag}
          onMomentumScrollBegin={onMomentumScrollBegin}
          onMomentumScrollEnd={onMomentumScrollEnd}
          testID="steps"
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
        >
          <View style={{ width: steps * stepWidth }}>
            {channels.map((channel) => (
              <ChannelSteps
                key={channel.id}
                channel={channel}
                pattern={pattern}
                stepWidth={stepWidth}
                onTapStep={onTapStep}
              />
            ))}
            {playingStep !== undefined && (
              <View
                pointerEvents="none"
                testID="playhead"
                style={[styles.playhead, { left: playingStep * stepWidth, width: stepWidth }]}
              >
                <View style={[StyleSheet.absoluteFill, styles.playheadTint]} />
              </View>
            )}
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <Button label="Add channel" onPress={onAddChannel} />
      </View>
      <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.hint}>
        {RACK_HINT}
      </Text>
    </ScrollView>
  );
};

/** A phone has no hover titles, where the web tells of its long presses, so they are told here. */
const RACK_HINT =
  "Tap a step to add a hit; hold it for a loud one. Tap a drum's name to hear it, an instrument's to draw its notes; hold a name for its settings. Hold a mute light to solo.";

const useStyles = themedStyles(({ colors, radius, typography }: Theme) =>
  StyleSheet.create({
    content: {
      padding: spacing.lg,
    },
    rack: {
      flexDirection: 'row',
    },
    footer: {
      flexDirection: 'row',
      paddingTop: spacing.md,
    },
    hint: {
      ...typography.footnote,
      paddingTop: spacing.md,
      color: colors.secondaryLabel,
    },
    playhead: {
      position: 'absolute',
      top: 0,
      bottom: 0,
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
