import { useCallback, useState, type ComponentRef, type FC } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import type { SongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Song } from '@/domain/song/types';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { PanelButton } from '../PanelButton';
import type { PlayingStep } from '../useStudioPlayback';
import { CodeEditor } from './CodeEditor';
import { CodeView } from './CodeView';
import { useCodeEditing } from './useCodeEditing';
import type { SongCodeState } from './useSongCode';

/** A session of editing the code, from Edit to Done. */
type Session = {
  /** The merging kind the songs it reads undo under, as one. */
  readonly mergingKind: string;
  /** The song the editor's code stands for; any other song was edited outside the editor. */
  readonly song: Song;
  /** Counts the times an edit outside the editor gave the editor the song's code anew. */
  readonly restarts: number;
};

type CodePanelProps = SongCodeState & {
  readonly song: Song;
  readonly playhead: PlayingStep | undefined;
  /** Puts in a song read from the code; songs with one merging kind undo as one. */
  readonly onSongFromCode: (song: Song, mergingKind: string) => void;
  readonly onCopyCode: () => void;
  /** Asks the coach what a line does, as the web studio's "?" beside a line. */
  readonly onExplainLine: (line: string, lineNumber: number) => void;
};

/**
 * The song as C# code, as the web studio's code panel: it lights up as the song plays, and Edit
 * turns it into an editor whose code changes the beat. An edit made elsewhere while the code is
 * open, such as a tempo change or an undo, gives the editor the song's code anew.
 */
export const CodePanel: FC<CodePanelProps> = ({
  song,
  code,
  keepTyped,
  nextSessionKind,
  playhead,
  onSongFromCode,
  onCopyCode,
  onExplainLine,
}) => {
  const styles = useStyles();
  const [session, setSession] = useState<Session | undefined>(undefined);
  if (session !== undefined && session.song !== song) {
    setSession({ ...session, song, restarts: session.restarts + 1 });
  }

  const startEditing = useCallback(
    () => setSession({ mergingKind: nextSessionKind(), song, restarts: 0 }),
    [nextSessionKind, song],
  );
  const stopEditing = useCallback(() => setSession(undefined), []);

  const onRead = useCallback(
    (read: Song, readCode: SongCode) => {
      // Code changed only in its comments or layout plays the same song: keep it, but record no
      // undo step that changes nothing.
      if (writeSongCode(read) === writeSongCode(song)) {
        keepTyped(song, readCode);
        return;
      }
      keepTyped(read, readCode);
      setSession((open) => open && { ...open, song: read });
      onSongFromCode(read, session?.mergingKind ?? nextSessionKind());
    },
    [song, session?.mergingKind, keepTyped, onSongFromCode, nextSessionKind],
  );

  return (
    <View style={styles.panel}>
      {session === undefined ? (
        <>
          <View style={styles.bar}>
            <Text style={styles.hint}>Draw on the grid or edit the code: they stay in sync.</Text>
            <PanelButton label="Copy" spoken="Copy the code" onPress={onCopyCode} />
            <PanelButton label="Edit" spoken="Edit the code" onPress={startEditing} />
          </View>
          <CodeView
            code={code}
            channels={song.channels}
            playhead={playhead}
            onExplainLine={onExplainLine}
          />
        </>
      ) : (
        <EditingSession
          key={`${session.mergingKind}:${session.restarts}`}
          initialText={code.text}
          onRead={onRead}
          onDone={stopEditing}
        />
      )}
    </View>
  );
};

type EditingSessionProps = {
  readonly initialText: string;
  readonly onRead: (song: Song, code: SongCode) => void;
  readonly onDone: () => void;
};

/** The editor and its bar, kept clear of the keyboard. */
const EditingSession: FC<EditingSessionProps> = ({ initialText, onRead, onDone }) => {
  const styles = useStyles();
  const editing = useCodeEditing({ initialText, onRead });
  const { tryFinish } = editing;
  const { setNode, keyboardOffset, measure } = useKeyboardOffset();

  // Code with a mistake stays open to be put right, or is discarded for the last code that read.
  const done = useCallback(() => {
    if (tryFinish() === 'finished') onDone();
  }, [tryFinish, onDone]);

  return (
    <View ref={setNode} onLayout={measure} style={styles.panel}>
      <KeyboardAvoidingView
        behavior={KEYBOARD_BEHAVIOR}
        keyboardVerticalOffset={keyboardOffset}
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
    </View>
  );
};

/**
 * Android resizes the window for the keyboard itself; iOS needs the view to make room, by as much
 * as the keyboard covers.
 */
const KEYBOARD_BEHAVIOR = Platform.select({ ios: 'padding' as const, default: undefined });

/**
 * How far down the window the editor starts, below the studio's header and tabs: the keyboard's
 * overlap is measured from the top of the window, not of the editor.
 */
const useKeyboardOffset = () => {
  const [node, setNode] = useState<ComponentRef<typeof View> | null>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const measure = useCallback(() => {
    node?.measureInWindow((_x, top) => setKeyboardOffset(top));
  }, [node]);
  return { setNode, keyboardOffset, measure };
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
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
  }),
);
