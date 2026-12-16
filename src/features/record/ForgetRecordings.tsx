import { useCallback, useState, type FC } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { reportProblem } from '@/platform/reportProblem';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

type ForgetState = 'kept' | 'forgotten' | 'failed';

const STATE_MESSAGES = {
  kept: 'The sounds you record stay on this phone, and are never uploaded.',
  forgotten: 'Your recordings are deleted.',
  failed: 'Your recordings could not be deleted. Try again.',
} as const satisfies Record<ForgetState, string>;

type ForgetRecordingsProps = {
  readonly store?: RecordingStore;
};

/**
 * Deletes every sound recorded on the phone, after asking. A beat that played one plays its drum
 * in its place from then on.
 */
export const ForgetRecordings: FC<ForgetRecordingsProps> = ({ store = fileRecordingStore }) => {
  const styles = useStyles();
  const [state, setState] = useState<ForgetState>('kept');

  const forget = useCallback(() => {
    store.removeAll().then(
      () => setState('forgotten'),
      (error: unknown) => {
        reportProblem('The recordings could not be deleted.', error);
        setState('failed');
      },
    );
  }, [store]);

  const confirm = useCallback(() => {
    Alert.alert(
      'Delete your recordings?',
      'Every sound you recorded goes. Beats that used them play drums in their place.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: forget },
      ],
    );
  }, [forget]);

  return (
    <View style={styles.section}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {STATE_MESSAGES[state]}
      </Text>
      {state !== 'forgotten' && (
        <View style={styles.button}>
          <Button label="Delete my recordings" isDestructive onPress={confirm} />
        </View>
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    section: {
      gap: spacing.sm,
    },
    text: {
      ...typography.callout,
      color: colors.label,
    },
    button: {
      alignSelf: 'flex-start',
    },
  }),
);
