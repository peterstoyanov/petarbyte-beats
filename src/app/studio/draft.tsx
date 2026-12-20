import { Stack, useRouter } from 'expo-router';
import { useCallback, useMemo, useState, type FC, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { useMessages } from '@/features/language/LanguageProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** The song being worked on, opened where it was left. */
const DraftScreen: FC = () => {
  const styles = useStyles();
  const { draft: words } = useMessages(STUDIO_MESSAGES);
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
        <Stack.Screen options={{ title: words.title }} />
        <ActivityIndicator accessibilityLabel={words.opening} />
      </View>
    );
  }
  if (result === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.title }} />
        <MissingScreen message={words.none} />
      </>
    );
  }
  if (result.status !== 'parsed') {
    return (
      <Message text={words.broken(result.problem.message)}>
        <Pressable accessibilityRole="button" onPress={discard} style={styles.discard}>
          <Text style={styles.discardLabel}>{words.discard}</Text>
        </Pressable>
      </Message>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: words.title }} />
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
  const { draft } = useMessages(STUDIO_MESSAGES);
  return (
    <View style={styles.message}>
      <Stack.Screen options={{ title: draft.title }} />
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
