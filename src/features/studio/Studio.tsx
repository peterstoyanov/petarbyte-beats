import { useCallback, useMemo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Song } from '@/domain/song/types';
import { firstStudioView, showsCode } from '@/domain/start/makerPath';
import { useLessonsDone } from '@/features/lessons/LessonsProvider';
import { useNotice } from '@/features/notice/useNotice';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { ChannelPanel } from './channel/ChannelPanel';
import { SoundPicker } from './channel/SoundPicker';
import { useChannelActions } from './channel/useChannelActions';
import { useSoundPicking } from './channel/useSoundPicking';
import { CoachSheet } from './coach/CoachSheet';
import { LessonBanner } from './coach/LessonBanner';
import { useStudioCoach } from './coach/useStudioCoach';
import { CodePanel } from './code/CodePanel';
import { useSongCode } from './code/useSongCode';
import { FloppyHelper } from './helper/FloppyHelper';
import { useStudioHelper } from './helper/useStudioHelper';
import { Mixer } from './mixer/Mixer';
import { PatternStrip } from './patterns/PatternStrip';
import { SongPanel } from './patterns/SongPanel';
import { usePatternActions } from './patterns/usePatternActions';
import { ChannelRack } from './rack/ChannelRack';
import { StudioRoll } from './roll/StudioRoll';
import { useExport } from './share/useExport';
import type { StudioStart } from './studioStart';
import { StudioTabs } from './StudioTabs';
import { TransportBar } from './transport/TransportBar';
import { TransportTools } from './transport/TransportTools';
import { usePlayMode } from './transport/usePlayMode';
import { useAutosave } from './useAutosave';
import { useRecording } from './useRecording';
import { useSongEditor } from './useSongEditor';
import { useStudioPlayback } from './useStudioPlayback';
import { useStudioStart } from './useStudioStart';
import { useStudioTaps } from './useStudioTaps';
import { useStudioView } from './useStudioView';

/** How long a message about an edit, such as "Code copied.", stays on screen. */
const NOTICE_MS = 3000;

type StudioProps = {
  readonly initialSong: Song;
  /** Opens a built-in song in a studio of its own, when the coach is asked to. */
  readonly onOpenSong: (presetId: string) => void;
  /** What to do as the studio opens, as the welcome asks. */
  readonly start?: StudioStart | undefined;
};

/**
 * The studio: the transport on top, the patterns, and below them one of its views: the channel
 * rack, the piano roll, the song's settings, the mixer or the code.
 */
export const Studio: FC<StudioProps> = ({ initialSong, onOpenSong, start }) => {
  const styles = useStyles();
  const editor = useSongEditor(initialSong);
  const { mode, chooseMode } = usePlayMode(initialSong, editor.fillArrangement);
  const playback = useStudioPlayback({
    song: editor.song,
    editedPatternIndex: editor.editedPatternIndex,
    onPatternPlaying: editor.showPattern,
    mode,
  });
  const editNotice = useNotice({ hideAfterMs: NOTICE_MS });
  const { tell } = editNotice;
  const notice = playback.notice ?? editNotice.notice;
  const patternActions = usePatternActions({ editor, notice: editNotice });

  useAutosave(editor.song);
  // The studio holds the code, so code as the user typed it outlives a switch of tabs.
  const { path, language, chooseLanguage } = useOnboarding();
  const songCode = useSongCode(editor.song, language);
  const exporting = useExport({
    song: editor.song,
    editedPatternIndex: editor.editedPatternIndex,
    code: songCode.code.text,
    language,
    tell,
  });
  const hasCode = showsCode(path);
  const studioView = useStudioView(editor.song.channels, firstStudioView(path));
  const { openInRoll, closePanel, followRename } = studioView;

  const channelActions = useChannelActions({
    editor,
    hear: playback.hear,
    openInRoll,
    closePanel,
    followRename,
    tell,
  });
  const soundPicking = useSoundPicking(channelActions.add);
  const recording = useRecording({
    recordingStep: playback.recordingStep,
    recordHit: editor.recordHit,
    recordNote: editor.recordNote,
    tell,
  });
  const taps = useStudioTaps({
    tapStep: editor.tapStep,
    audition: playback.audition,
    recording,
    openInRoll,
  });

  // Another song opens over this studio, which stays open beneath it, so its song stops first.
  const { stop } = playback;
  const openAnotherSong = useCallback(
    (presetId: string) => {
      stop();
      onOpenSong(presetId);
    },
    [stop, onOpenSong],
  );
  const { done: lessonsDone } = useLessonsDone();
  const coachContext = useMemo(
    () => ({ song: editor.song, pattern: editor.pattern }),
    [editor.song, editor.pattern],
  );
  const coach = useStudioCoach({
    context: coachContext,
    isPlaying: playback.isPlaying,
    play: playback.play,
    stop: playback.stop,
    replaceSong: editor.replaceSong,
    stepBy: playback.stepBy,
    setTempo: editor.setTempo,
    setSwing: editor.setSwing,
    addChannel: channelActions.add,
    openSong: openAnotherSong,
    showView: studioView.showView,
    auditionNote: playback.auditionNote,
    hasCode,
  });
  useStudioStart(start, { play: playback.play, startLesson: coach.lesson.start });
  const helper = useStudioHelper({
    coach,
    isPlaying: playback.isPlaying,
    lessonsDoneCount: lessonsDone.size,
  });

  // The mixer's settings hold in every pattern, so it has no use for the pattern strip.
  const isPatternStripShown = studioView.view !== 'mixer';

  return (
    <View style={styles.studio}>
      <TransportBar
        isPlaying={playback.isPlaying}
        mode={mode}
        onModeChange={chooseMode}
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
      <TransportTools
        isMetronomeOn={playback.isMetronomeOn}
        isRecording={recording.isRecording}
        onToggleMetronome={playback.toggleMetronome}
        onToggleRecording={recording.toggleRecording}
        onStep={coach.stepBy}
        onTempoChange={editor.setTempo}
        onOpenCoach={coach.open}
        coachHint={coach.chat.askHint}
      />
      <LessonBanner lesson={coach.lesson} context={coachContext} />
      <StudioTabs view={studioView.view} hasCode={hasCode} onChange={studioView.showView} />
      {isPatternStripShown && (
        <PatternStrip
          patterns={editor.song.patterns}
          shownIndex={editor.editedPatternIndex}
          playingName={playback.isPlaying ? playback.playhead?.patternName : undefined}
          onShow={editor.showPattern}
          onAdd={patternActions.add}
        />
      )}
      {studioView.view === 'rack' && (
        <ChannelRack
          channels={editor.song.channels}
          pattern={editor.pattern}
          playhead={playback.playhead}
          onTapStep={taps.onTapStep}
          onToggleMute={editor.toggleMute}
          onToggleSolo={editor.toggleSolo}
          onTapName={taps.onTapName}
          onOpenSettings={studioView.openPanel}
          onAddChannel={soundPicking.start}
        />
      )}
      {studioView.view === 'roll' && (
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
          onPressKey={taps.onPressKey}
        />
      )}
      {studioView.view === 'song' && (
        <SongPanel
          song={editor.song}
          pattern={editor.pattern}
          onBars={editor.setPatternBars}
          onRename={patternActions.rename}
          onDuplicate={patternActions.duplicate}
          onDelete={editor.deletePattern}
          onKey={editor.setKey}
          onAppend={editor.appendToArrangement}
          onRemove={editor.removeFromArrangement}
          onMove={editor.moveInArrangement}
          exporting={exporting}
        />
      )}
      {studioView.view === 'mixer' && (
        <Mixer
          song={editor.song}
          isPlaying={playback.isPlaying}
          levelOf={playback.levelOf}
          masterLevel={playback.masterLevel}
          onToggleMute={editor.toggleMute}
          onToggleSolo={editor.toggleSolo}
          onOpenSettings={studioView.openPanel}
          onSetting={editor.setChannelSetting}
          onMasterValue={editor.setMasterValue}
        />
      )}
      {studioView.view === 'code' && (
        <CodePanel
          {...songCode}
          song={editor.song}
          playhead={playback.playhead}
          onSongFromCode={editor.replaceSong}
          onCopyCode={exporting.copyCode}
          onExplainLine={coach.explainLine}
          onChooseLanguage={chooseLanguage}
        />
      )}
      {soundPicking.isPicking && (
        <SoundPicker
          title="Add a channel"
          choice="any"
          onPick={soundPicking.pick}
          onHear={playback.hearSound}
          onClose={soundPicking.cancel}
        />
      )}
      {helper.isShown && (
        <FloppyHelper
          floppy={helper.floppy}
          onFirstBeat={helper.firstBeat}
          onAsk={coach.open}
          onWriteCode={hasCode ? helper.writeCode : undefined}
          onOpenBook={helper.openBook}
        />
      )}
      {coach.isOpen && (
        <CoachSheet
          chat={coach.chat}
          lessonsDone={lessonsDone}
          onAction={coach.act}
          onClose={coach.close}
        />
      )}
      {studioView.panelChannel !== undefined && (
        <ChannelPanel
          channel={studioView.panelChannel}
          onRename={channelActions.rename}
          onChangeSound={editor.changeSound}
          onSetting={editor.setChannelSetting}
          onHear={playback.hear}
          onDelete={channelActions.remove}
          onCopyFirstBar={editor.copyFirstBar}
          hasSeveralBars={editor.pattern.bars > 1}
          onClose={closePanel}
        />
      )}
      {notice !== undefined && (
        // Over the studio, not in its flow, so a message coming and going moves nothing.
        <View style={styles.noticeLayer}>
          <View style={styles.noticeBox}>
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
              {notice}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    studio: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    noticeLayer: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: spacing.xl,
      alignItems: 'center',
      // It only says something; taps go through it to the studio.
      pointerEvents: 'none',
    },
    noticeBox: {
      ...surfaces.panel,
      ...surfaces.glow,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    notice: {
      ...typography.subhead,
      color: colors.label,
    },
  }),
);
