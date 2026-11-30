import { useCallback, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Channel, Song } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import { ChannelRack } from './rack/ChannelRack';
import { StudioRoll } from './roll/StudioRoll';
import { StudioTabs } from './StudioTabs';
import { TransportBar } from './transport/TransportBar';
import { useSongEditor, type StepTap } from './useSongEditor';
import { useStudioPlayback } from './useStudioPlayback';
import { useAutosave } from './useAutosave';
import { useStudioView } from './useStudioView';

type StudioProps = {
  readonly initialSong: Song;
};

/**
 * The studio: the transport on top, and below it the pattern on screen in the channel rack or, for
 * one instrument, in the piano roll.
 */
export const Studio: FC<StudioProps> = ({ initialSong }) => {
  const editor = useSongEditor(initialSong);
  const playback = useStudioPlayback({
    song: editor.song,
    editedPatternIndex: editor.editedPatternIndex,
    onPatternPlaying: editor.showPattern,
  });
  useAutosave(editor.song);
  const { tapStep } = editor;
  const { audition } = playback;
  const studioView = useStudioView(editor.song.channels);
  const { openInRoll } = studioView;

  // The rack says which channel was tapped, so this keeps its identity when channels change, and a
  // mute does not redraw every step.
  const onTapStep = useCallback(
    (tap: StepTap, channel: Channel) => {
      const value = tapStep(tap);
      if (channel.kind === 'drum') audition(channel, value);
    },
    [tapStep, audition],
  );

  // A drum's name plays it; an instrument's name opens its notes, as in the web studio.
  const onTapName = useCallback(
    (channel: Channel) => {
      if (channel.kind === 'drum') audition(channel, 1);
      else openInRoll(channel);
    },
    [audition, openInRoll],
  );

  return (
    <View style={styles.studio}>
      <TransportBar
        isPlaying={playback.isPlaying}
        mode={playback.mode}
        pattern={editor.pattern}
        bpm={editor.song.bpm}
        swing={editor.song.swing}
        onTogglePlay={playback.togglePlay}
        onTempoChange={editor.setTempo}
        onSwingChange={editor.setSwing}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        onUndo={editor.undo}
        onRedo={editor.redo}
      />
      {playback.notice !== undefined && (
        <Text
          selectable
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.notice}
        >
          {playback.notice}
        </Text>
      )}
      <StudioTabs view={studioView.view} onChange={studioView.showView} />
      {studioView.view === 'rack' ? (
        <ChannelRack
          channels={editor.song.channels}
          pattern={editor.pattern}
          playhead={playback.playhead}
          onTapStep={onTapStep}
          onToggleMute={editor.toggleMute}
          onToggleSolo={editor.toggleSolo}
          onTapName={onTapName}
        />
      ) : (
        <StudioRoll
          song={editor.song}
          pattern={editor.pattern}
          instruments={studioView.instruments}
          channel={studioView.rollChannel}
          playhead={playback.playhead}
          onPickChannel={studioView.pickRollChannel}
          onReplaceNotes={editor.replaceNotes}
          onTranspose={editor.transposeNotes}
          onClear={editor.clearNotes}
          onSetVelocity={editor.setVelocityAt}
          onHearNote={playback.auditionNote}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  studio: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notice: {
    ...typography.subhead,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    color: colors.label,
  },
});
