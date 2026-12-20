import { useCallback, useState, type FC } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { reportProblem } from '@/platform/reportProblem';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { RECORD_MESSAGES } from './recordMessages';

type ForgetState = 'kept' | 'forgotten' | 'failed';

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
  const { forget: words } = useMessages(RECORD_MESSAGES);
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
    Alert.alert(words.ask, words.askAbout, [
      { text: words.cancel, style: 'cancel' },
      { text: words.delete, style: 'destructive', onPress: forget },
    ]);
  }, [forget, words]);

  return (
    <View style={styles.section}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {words.states[state]}
      </Text>
      {state !== 'forgotten' && (
        <View style={styles.button}>
          <Button label={words.button} isDestructive onPress={confirm} />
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
