import { useCallback, useMemo, useState, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { MidiNote } from '@/domain/music/notes';
import type { PlayMode } from '@/domain/playback/scheduleSteps';
import type { PatternName } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Channel, InstrumentChannel, Song } from '@/domain/song/types';
import type { SoundId } from '@/domain/sounds/catalog';
import { useLessonsDone } from '@/features/lessons/LessonsProvider';
import { useNotice } from '@/features/notice/useNotice';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { ChannelPanel } from './channel/ChannelPanel';
import { SoundPicker } from './channel/SoundPicker';
import { useChannelActions } from './channel/useChannelActions';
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
import { ChannelRack } from './rack/ChannelRack';
import { StudioRoll } from './roll/StudioRoll';
import { useExport } from './share/useExport';
import type { StudioStart } from './studioStart';
import { useStudioStart } from './useStudioStart';
import { StudioTabs } from './StudioTabs';
import { TransportBar } from './transport/TransportBar';
import { TransportTools } from './transport/TransportTools';
import { useAutosave } from './useAutosave';
import { useRecording } from './useRecording';
import { useSongEditor, type StepTap } from './useSongEditor';
import { useStudioPlayback } from './useStudioPlayback';
import { useStudioView } from './useStudioView';

/** What the studio says when a song has as many patterns as it can, as the web studio does. */
const PATTERNS_FULL = `${SONG_LIMITS.maxPatterns} patterns at most.`;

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
  // A song opens in song mode when it has an arrangement, as in the web studio. The mode stays as
  // chosen even when the arrangement is emptied: song mode then plays the pattern on screen.
  const [mode, setMode] = useState<PlayMode>(
    initialSong.arrangement.length > 0 ? 'song' : 'pattern',
  );
  const playback = useStudioPlayback({
    song: editor.song,
    editedPatternIndex: editor.editedPatternIndex,
    onPatternPlaying: editor.showPattern,
    mode,
  });
  const { fillArrangement, addPattern, duplicatePattern, renamePattern } = editor;
  const editNotice = useNotice();
  const { tell, clear: clearEditNotice } = editNotice;
  const notice = playback.notice ?? editNotice.notice;

  /** A pattern made clears the last notice; one past the limit is refused, and says why. */
  const tellIfFull = useCallback(
    (isMade: boolean) => (isMade ? clearEditNotice() : tell(PATTERNS_FULL)),
    [tell, clearEditNotice],
  );
  const add = useCallback(() => tellIfFull(addPattern()), [tellIfFull, addPattern]);
  const duplicate = useCallback(
    () => tellIfFull(duplicatePattern()),
    [tellIfFull, duplicatePattern],
  );
  const rename = useCallback(
    (patternName: PatternName, text: string) => {
      const status = renamePattern(patternName, text);
      return status === 'renamed' ? undefined : status;
    },
    [renamePattern],
  );
  // Song mode with no arrangement plays every pattern once, as the web studio fills it.
  const chooseMode = useCallback(
    (next: PlayMode) => {
      if (next === 'song') fillArrangement();
      setMode(next);
    },
    [fillArrangement],
  );
  useAutosave(editor.song);
  // The studio holds the code, so code as the user typed it outlives a switch of tabs.
  const songCode = useSongCode(editor.song);
  const exporting = useExport({
    song: editor.song,
    editedPatternIndex: editor.editedPatternIndex,
    code: songCode.code.text,
    tell,
  });
  const { tapStep } = editor;
  const { audition } = playback;
  const studioView = useStudioView(editor.song.channels);
  const { openInRoll, closePanel, followRename } = studioView;

  const [isAddingChannel, setIsAddingChannel] = useState(false);
  const channelActions = useChannelActions({
    editor,
    hear: playback.hear,
    openInRoll,
    closePanel,
    followRename,
    tell,
  });
  const { add: addChannel } = channelActions;
  const startAddingChannel = useCallback(() => setIsAddingChannel(true), []);
  const stopAddingChannel = useCallback(() => setIsAddingChannel(false), []);
  const addChannelWith = useCallback(
    (sound: SoundId) => {
      setIsAddingChannel(false);
      addChannel(sound);
    },
    [addChannel],
  );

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
  const recording = useRecording({
    recordingStep: playback.recordingStep,
    recordHit: editor.recordHit,
    recordNote: editor.recordNote,
    tell,
  });
  const { recordDrum, recordKey } = recording;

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
    addChannel,
    openSong: openAnotherSong,
    showView: studioView.showView,
    auditionNote: playback.auditionNote,
  });
  useStudioStart(start, { play: playback.play, startLesson: coach.lesson.start });
  const helper = useStudioHelper({
    coach,
    isPlaying: playback.isPlaying,
    lessonsDoneCount: lessonsDone.size,
  });

  const onTapName = useCallback(
    (channel: Channel) => {
      if (channel.kind === 'drum') {
        audition(channel, 1);
        recordDrum(channel.id);
      } else {
        openInRoll(channel);
      }
    },
    [audition, openInRoll, recordDrum],
  );
  const onPressKey = useCallback(
    (channel: InstrumentChannel, midi: MidiNote) => recordKey(channel.id, midi),
    [recordKey],
  );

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
      />
      <LessonBanner lesson={coach.lesson} context={coachContext} />
      {notice !== undefined && (
        <Text
          selectable
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.notice}
        >
          {notice}
        </Text>
      )}
      <StudioTabs view={studioView.view} onChange={studioView.showView} />
      {isPatternStripShown && (
        <PatternStrip
          patterns={editor.song.patterns}
          shownIndex={editor.editedPatternIndex}
          playingName={playback.isPlaying ? playback.playhead?.patternName : undefined}
          onShow={editor.showPattern}
          onAdd={add}
        />
      )}
      {studioView.view === 'rack' && (
        <ChannelRack
          channels={editor.song.channels}
          pattern={editor.pattern}
          playhead={playback.playhead}
          onTapStep={onTapStep}
          onToggleMute={editor.toggleMute}
          onToggleSolo={editor.toggleSolo}
          onTapName={onTapName}
          onOpenSettings={studioView.openPanel}
          onAddChannel={startAddingChannel}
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
          onPressKey={onPressKey}
        />
      )}
      {studioView.view === 'song' && (
        <SongPanel
          song={editor.song}
          pattern={editor.pattern}
          onBars={editor.setPatternBars}
          onRename={rename}
          onDuplicate={duplicate}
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
        />
      )}
      {isAddingChannel && (
        <SoundPicker
          title="Add a channel"
          choice="any"
          onPick={addChannelWith}
          onClose={stopAddingChannel}
        />
      )}
      {helper.isShown && (
        <FloppyHelper
          floppy={helper.floppy}
          onFirstBeat={helper.firstBeat}
          onAsk={coach.open}
          onWriteCode={helper.writeCode}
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
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    studio: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    notice: {
      ...typography.subhead,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      color: colors.label,
    },
  }),
);
