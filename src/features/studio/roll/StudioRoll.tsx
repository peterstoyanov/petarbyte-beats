import { useCallback, useMemo, useState, type FC } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import type {
  NoteReplacement,
  NoteTrack,
  Transposition,
  VelocityEdit,
} from '@/domain/editing/noteEdits';
import type { ChordShape } from '@/domain/music/chords';
import type { MidiNote } from '@/domain/music/notes';
import type { ChannelId } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import type { InstrumentChannel, Pattern, Song } from '@/domain/song/types';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { useNotice } from '@/features/notice/useNotice';
import { useStageWidth } from '@/features/studio/StageWidth';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { KeyboardRoll } from './KeyboardRoll';
import { PianoRoll } from './PianoRoll';
import { RollChannelPicker } from './RollChannelPicker';
import type { RollEdit } from './rollDrag';
import { ROLL_MESSAGES } from './rollMessages';
import { RollToolbar, type RollLayout } from './RollToolbar';

/** Below this width the keys suit the screen better than the roll, as on a phone held upright. */
const KEYS_BELOW_WIDTH = 600;

type StudioRollProps = {
  readonly song: Song;
  readonly pattern: Pattern;
  readonly instruments: readonly InstrumentChannel[];
  readonly channel: InstrumentChannel | undefined;
  readonly playhead: PlayingStep | undefined;
  readonly onPickChannel: (channelId: ChannelId) => void;
  readonly onReplaceNotes: (replacement: NoteReplacement) => void;
  readonly onTranspose: (transposition: Transposition) => boolean;
  readonly onClear: (track: NoteTrack) => void;
  /** Edits with the same gesture number undo as one. */
  readonly onSetVelocity: (edit: VelocityEdit, gesture: number) => void;
  readonly onHearNote: (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;
  /** Told of a key of the roll pressed, so a key can record a note while the song plays. */
  readonly onPressKey: (channel: InstrumentChannel, midi: MidiNote) => void;
};

/**
 * The studio's notes view: the instrument to edit, the tools, and its notes, on a phone as keys
 * with time running down, on a wider screen as the piano roll; the tools switch between them.
 */
export const StudioRoll: FC<StudioRollProps> = ({
  song,
  pattern,
  instruments,
  channel,
  playhead,
  onPickChannel,
  onReplaceNotes,
  onTranspose,
  onClear,
  onSetVelocity,
  onHearNote,
  onPressKey,
}) => {
  const styles = useStyles();
  const words = useMessages(ROLL_MESSAGES);
  const { locale } = useLanguage();
  const [shape, setShape] = useState<ChordShape>('note');
  const [snapsToKey, setSnapsToKey] = useState(false);
  const [fixedLength, setFixedLength] = useState<Steps | undefined>(undefined);
  const { notice, tell, clear: clearNotice } = useNotice();
  const stageWidth = useStageWidth();
  const [layout, setLayout] = useState<RollLayout>(stageWidth < KEYS_BELOW_WIDTH ? 'keys' : 'roll');
  const draw = useMemo(() => ({ shape, snapsToKey }), [shape, snapsToKey]);
  const patternName = pattern.name;
  const channelId = channel?.id;
  const hasNotes = channelId !== undefined && (pattern.notes[channelId]?.length ?? 0) > 0;

  const onEdit = useCallback(
    (edit: RollEdit) => {
      if (channelId !== undefined) onReplaceNotes({ pattern: patternName, channelId, ...edit });
    },
    [onReplaceNotes, patternName, channelId],
  );
  const onHear = useCallback(
    (midi: MidiNote, velocity: number) => {
      if (channel !== undefined) onHearNote(channel, midi, velocity);
    },
    [onHearNote, channel],
  );
  const pressKey = useCallback(
    (midi: MidiNote) => {
      if (channel !== undefined) onPressKey(channel, midi);
    },
    [onPressKey, channel],
  );

  const onVelocity = useCallback(
    (step: Steps, velocity: number, gesture: number) => {
      if (channelId !== undefined) {
        onSetVelocity({ pattern: patternName, channelId, step, velocity }, gesture);
      }
    },
    [onSetVelocity, patternName, channelId],
  );

  const transpose = useCallback(
    (semitones: number) => {
      if (channel === undefined) return;
      clearNotice();
      if (!onTranspose({ pattern: patternName, channelId: channel.id, semitones })) {
        tell(words.pastRange(soundLabelIn(channel.sound, locale)));
      }
    },
    [channel, patternName, onTranspose, tell, clearNotice, words, locale],
  );

  // There is no undo yet, so clearing asks first, unlike the web studio.
  const confirmClear = useCallback(() => {
    if (channelId === undefined) return;
    Alert.alert(words.clearTitle(channelId), words.clearMessage(channelId, patternName), [
      { text: words.cancel, style: 'cancel' },
      {
        text: words.clear,
        style: 'destructive',
        onPress: () => onClear({ pattern: patternName, channelId }),
      },
    ]);
  }, [channelId, patternName, onClear, words]);

  if (channel === undefined) {
    return (
      <View style={styles.empty}>
        <Text style={styles.message}>{words.noInstruments}</Text>
      </View>
    );
  }
  return (
    <View style={styles.roll}>
      <RollChannelPicker channels={instruments} selectedId={channel.id} onSelect={onPickChannel} />
      <RollToolbar
        shape={shape}
        onShape={setShape}
        length={fixedLength}
        onLength={setFixedLength}
        snapsToKey={snapsToKey}
        onSnap={setSnapsToKey}
        onTranspose={transpose}
        onClear={confirmClear}
        hasNotes={hasNotes}
        layout={layout}
        onLayoutChange={setLayout}
      />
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
      {layout === 'keys' ? (
        <KeyboardRoll
          // Each instrument opens on its own notes.
          key={channel.id}
          song={song}
          channel={channel}
          pattern={pattern}
          playhead={playhead}
          draw={draw}
          fixedLength={fixedLength}
          onEdit={onEdit}
          onHear={onHear}
          onPressKey={pressKey}
        />
      ) : (
        <PianoRoll
          song={song}
          channel={channel}
          pattern={pattern}
          playhead={playhead}
          draw={draw}
          fixedLength={fixedLength}
          onEdit={onEdit}
          onHear={onHear}
          onPressKey={pressKey}
          onVelocity={onVelocity}
        />
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    roll: {
      flex: 1,
    },
    empty: {
      flex: 1,
      padding: spacing.lg,
    },
    message: {
      ...typography.body,
      color: colors.secondaryLabel,
    },
    notice: {
      ...typography.subhead,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
      color: colors.label,
    },
  }),
);
