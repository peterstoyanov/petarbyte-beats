import { useCallback, useMemo, useState, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
import { CodeStrip } from './code/CodeStrip';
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
import { PlaySettings } from './transport/PlaySettings';
import { TransportBar } from './transport/TransportBar';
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
 * The studio: the patterns on top, one of its views below them (the beat, an instrument's notes,
 * the song's settings, the mix or the code), and at the bottom, where the thumb is, the views to
 * switch between and the transport. Under the beat runs the line of code of the channel touched
 * last.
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
    focus: studioView.focus,
  });
  const [isTempoOpen, setTempoOpen] = useState(false);
  const toggleTempo = useCallback(() => setTempoOpen((open) => !open), []);
  const openCode = useCallback(() => studioView.showView('code'), [studioView]);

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

  // During a lesson Floppy steps aside, and Help opens the coach.
  const help = helper.isShown ? helper.floppy.tap : coach.open;

  // The mixer's settings hold in every pattern, so it has no use for the pattern strip.
  const isPatternStripShown = studioView.view !== 'mixer';
  const focusedId = studioView.focusedId;

  return (
    <View style={styles.studio}>
      <LessonBanner lesson={coach.lesson} context={coachContext} />
      {isPatternStripShown && (
        <PatternStrip
          patterns={editor.song.patterns}
          shownIndex={editor.editedPatternIndex}
          playingName={playback.isPlaying ? playback.playhead?.patternName : undefined}
          onShow={editor.showPattern}
          onAdd={patternActions.add}
        />
      )}
      <View style={styles.stage}>
        {studioView.view === 'rack' && (
          <ChannelRack
            channels={editor.song.channels}
            pattern={editor.pattern}
            playhead={playback.playhead}
            focusedId={focusedId}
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
        {helper.isShown && (
          <FloppyHelper
            floppy={helper.floppy}
            onFirstBeat={helper.firstBeat}
            onAsk={coach.open}
            onWriteCode={hasCode ? helper.writeCode : undefined}
            onOpenBook={helper.openBook}
          />
        )}
        {notice !== undefined && (
          // Over the studio, not in its flow, so a message coming and going moves nothing.
          <View style={styles.noticeLayer}>
            <View style={styles.noticeBox}>
              <Text
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={styles.notice}
              >
                {notice}
              </Text>
            </View>
          </View>
        )}
      </View>
      {studioView.view === 'rack' && hasCode && focusedId !== undefined && (
        <CodeStrip
          code={songCode.code}
          language={language}
          channel={focusedId}
          pattern={editor.pattern.name}
          onOpen={openCode}
        />
      )}
      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        {isTempoOpen && (
          <PlaySettings
            mode={mode}
            onModeChange={chooseMode}
            bpm={editor.song.bpm}
            swing={editor.song.swing}
            onTempoChange={editor.setTempo}
            onSwingChange={editor.setSwing}
            isMetronomeOn={playback.isMetronomeOn}
            onToggleMetronome={playback.toggleMetronome}
            onStep={coach.stepBy}
          />
        )}
        <StudioTabs view={studioView.view} hasCode={hasCode} onChange={studioView.showView} />
        <TransportBar
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.togglePlay}
          bpm={editor.song.bpm}
          isTempoOpen={isTempoOpen}
          onToggleTempo={toggleTempo}
          canUndo={editor.canUndo}
          canRedo={editor.canRedo}
          onUndo={editor.undo}
          onRedo={editor.redo}
          isRecording={recording.isRecording}
          onToggleRecording={recording.toggleRecording}
          onHelp={help}
        />
      </SafeAreaView>
      {soundPicking.isPicking && (
        <SoundPicker
          title="Add a channel"
          choice="any"
          onPick={soundPicking.pick}
          onHear={playback.hearSound}
          onClose={soundPicking.cancel}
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
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    studio: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    stage: {
      flex: 1,
    },
    bottom: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      backgroundColor: colors.bar,
    },
    noticeLayer: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: spacing.lg,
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
