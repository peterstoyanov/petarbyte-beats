import { Stack, useRouter } from 'expo-router';
import { useCallback, useMemo, useState, type FC, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const TITLE = 'Your song';

/** The song being worked on, opened where it was left. */
const DraftScreen: FC = () => {
  const styles = useStyles();
  const draft = useDraftState();
  const { discardDraft } = useDraftActions();
  const router = useRouter();
  const openSong = useOpenSong();
  /** The code as it was when the studio opened; the studio keeps its own edits from there. */
  const [opened, setOpened] = useState<string | undefined>(undefined);
  if (opened === undefined && draft.status === 'ready' && draft.code !== undefined) {
    setOpened(draft.code);
  }
  const result = useMemo(
    () => (opened === undefined ? undefined : parseSongCode(opened)),
    [opened],
  );

  const discard = useCallback(() => {
    discardDraft();
    router.back();
  }, [discardDraft, router]);

  if (draft.status === 'loading') {
    return (
      <View style={styles.message}>
        <Stack.Screen options={{ title: TITLE }} />
        <ActivityIndicator accessibilityLabel="Opening your song" />
      </View>
    );
  }
  if (result === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: TITLE }} />
        <MissingScreen message="There is no song in progress. Open one to start." />
      </>
    );
  }
  if (result.status !== 'parsed') {
    return (
      <Message text={`Your song could not be opened: ${result.problem.message}`}>
        <Pressable accessibilityRole="button" onPress={discard} style={styles.discard}>
          <Text style={styles.discardLabel}>Discard it</Text>
        </Pressable>
      </Message>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: TITLE }} />
      <Studio initialSong={result.song} onOpenSong={openSong} />
    </>
  );
};

type MessageProps = {
  readonly text: string;
  readonly children?: ReactNode;
};

const Message: FC<MessageProps> = ({ text, children }) => {
  const styles = useStyles();
  return (
    <View style={styles.message}>
      <Stack.Screen options={{ title: TITLE }} />
      <Text selectable accessibilityRole="alert" style={styles.text}>
        {text}
      </Text>
      {children}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    message: {
      flex: 1,
      gap: spacing.lg,
      padding: spacing.lg,
      backgroundColor: colors.screen,
    },
    text: {
      ...typography.body,
      color: colors.label,
    },
    discard: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
    },
    discardLabel: {
      ...typography.body,
      color: colors.accent,
    },
  }),
);

// Expo Router finds each route by its file's default export.
export default DraftScreen;
