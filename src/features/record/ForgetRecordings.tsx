import { useCallback, useState, type FC } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { reportProblem } from '@/platform/reportProblem';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

type ForgetState = 'kept' | 'forgotten' | 'failed';

const STATE_MESSAGES = {
  kept: 'The sounds you record or bring in stay on this phone, and are never uploaded.',
  forgotten: 'Your sounds are deleted.',
  failed: 'Your sounds could not be deleted. Try again.',
} as const satisfies Record<ForgetState, string>;

type ForgetRecordingsProps = {
  readonly store?: Pick<RecordingStore, 'removeAll'>;
  readonly instruments?: Pick<InstrumentStore, 'removeAll'>;
};

/**
 * Deletes every sound of your own on the phone, recorded or brought in, after asking. A beat that
 * played one plays the app's own sound in its place from then on.
 */
export const ForgetRecordings: FC<ForgetRecordingsProps> = ({
  store = fileRecordingStore,
  instruments = fileInstrumentStore,
}) => {
  const styles = useStyles();
  const [state, setState] = useState<ForgetState>('kept');

  const forget = useCallback(() => {
    Promise.all([store.removeAll(), instruments.removeAll()]).then(
      () => setState('forgotten'),
      (error: unknown) => {
        reportProblem('The sounds of your own could not be deleted.', error);
        setState('failed');
      },
    );
  }, [store, instruments]);

  const confirm = useCallback(() => {
    Alert.alert(
      'Delete your sounds?',
      'Every sound you recorded or brought in goes. Beats that used them play the app’s own sounds in their place.',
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
          <Button label="Delete my sounds" isDestructive onPress={confirm} />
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
