import { useCallback, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { MidiNote } from '@/domain/music/notes';
import type { NoteReplacement } from '@/domain/editing/noteEdits';
import type { ChannelId } from '@/domain/song/ids';
import type { InstrumentChannel, Pattern, Song } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import type { PlayingStep } from '../useStudioPlayback';
import { PianoRoll } from './PianoRoll';
import { RollChannelPicker } from './RollChannelPicker';
import type { RollEdit } from './rollDrag';

type StudioRollProps = {
  readonly song: Song;
  readonly pattern: Pattern;
  readonly instruments: readonly InstrumentChannel[];
  readonly channel: InstrumentChannel | undefined;
  readonly playhead: PlayingStep | undefined;
  readonly onPickChannel: (channelId: ChannelId) => void;
  readonly onReplaceNotes: (replacement: NoteReplacement) => void;
  readonly onHearNote: (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;
};

/** The studio's piano roll view: the instrument to edit, and its roll. */
export const StudioRoll: FC<StudioRollProps> = ({
  song,
  pattern,
  instruments,
  channel,
  playhead,
  onPickChannel,
  onReplaceNotes,
  onHearNote,
}) => {
  const patternName = pattern.name;
  const channelId = channel?.id;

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

  if (channel === undefined) {
    return (
      <View style={styles.empty}>
        <Text style={styles.message}>This song has no instruments to draw notes for.</Text>
      </View>
    );
  }
  return (
    <View style={styles.roll}>
      <RollChannelPicker channels={instruments} selectedId={channel.id} onSelect={onPickChannel} />
      <PianoRoll
        song={song}
        channel={channel}
        pattern={pattern}
        playhead={playhead}
        onEdit={onEdit}
        onHear={onHear}
      />
    </View>
  );
};

const styles = StyleSheet.create({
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
});
