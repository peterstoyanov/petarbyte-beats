import { useCallback, useState, type FC } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import type { Song } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import { PanelButton } from '../PanelButton';
import type { PlayingStep } from '../useStudioPlayback';
import { CodeEditor } from './CodeEditor';
import { CodeView } from './CodeView';
import { useCodeEditing } from './useCodeEditing';
import { useSongCode, type SongCode } from './useSongCode';

/** Numbers each session of editing, so the songs one session reads undo as one. */
let editSessions = 0;

type CodePanelProps = {
  readonly song: Song;
  readonly playhead: PlayingStep | undefined;
  /** Puts in a song read from the code; songs with one merging kind undo as one. */
  readonly onSongFromCode: (song: Song, mergingKind: string) => void;
};

/**
 * The song as C# code, as the web studio's code panel: it lights up as the song plays, and Edit
 * turns it into an editor whose code changes the beat.
 */
export const CodePanel: FC<CodePanelProps> = ({ song, playhead, onSongFromCode }) => {
  const { code, keepTyped } = useSongCode(song);
  const [session, setSession] = useState<number | undefined>(undefined);

  const startEditing = useCallback(() => setSession(++editSessions), []);
  const stopEditing = useCallback(() => setSession(undefined), []);

  return (
    <View style={styles.panel}>
      {session === undefined ? (
        <>
          <View style={styles.bar}>
            <Text style={styles.hint}>Draw on the grid or edit the code: they stay in sync.</Text>
            <PanelButton label="Edit" spoken="Edit the code" onPress={startEditing} />
          </View>
          <CodeView code={code} channels={song.channels} playhead={playhead} />
        </>
      ) : (
        <EditingSession
          key={session}
          session={session}
          code={code}
          keepTyped={keepTyped}
          onSongFromCode={onSongFromCode}
          onDone={stopEditing}
        />
      )}
    </View>
  );
};

type EditingSessionProps = {
  readonly session: number;
  readonly code: SongCode;
  readonly keepTyped: (song: Song, code: SongCode) => void;
  readonly onSongFromCode: CodePanelProps['onSongFromCode'];
  readonly onDone: () => void;
};

/** One session of editing the code, from Edit to Done. */
const EditingSession: FC<EditingSessionProps> = ({
  session,
  code,
  keepTyped,
  onSongFromCode,
  onDone,
}) => {
  const onRead = useCallback(
    (read: Song, readCode: SongCode) => {
      keepTyped(read, readCode);
      onSongFromCode(read, `code:${session}`);
    },
    [keepTyped, onSongFromCode, session],
  );
  const editing = useCodeEditing({ initialText: code.text, onRead });
  const { finish } = editing;
  // Code with a mistake stays open to be put right, or discarded for the last code that read.
  const done = useCallback(() => {
    if (finish()) onDone();
  }, [finish, onDone]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: 'height' })}
      style={styles.panel}
    >
      <View style={styles.bar}>
        <Text style={styles.hint}>Change the code and the beat changes.</Text>
        {editing.problem !== undefined && (
          <PanelButton
            label="Discard"
            spoken="Discard the code with the mistake"
            isDestructive
            onPress={onDone}
          />
        )}
        <PanelButton label="Done" spoken="Done editing the code" onPress={done} />
      </View>
      <CodeEditor text={editing.text} problem={editing.problem} onChange={editing.change} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  panel: {
    flex: 1,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  hint: {
    ...typography.footnote,
    flex: 1,
    color: colors.secondaryLabel,
  },
});
