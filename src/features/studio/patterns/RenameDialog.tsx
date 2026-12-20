import { useState, type FC } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** Why a name was refused: not a name the code can use, or one already taken. */
export type RenameRefusal = 'invalid' | 'taken';

type RenameDialogProps = {
  readonly current: string;
  /** What screen readers call the field: a pattern's or a channel's name. */
  readonly fieldLabel: string;
  /** Tries a name: undefined when it was taken up, or why it was refused. */
  readonly onRename: (name: string) => RenameRefusal | undefined;
  readonly onClose: () => void;
};

/** Asks for a pattern's or a channel's new name, its name in the code. */
export const RenameDialog: FC<RenameDialogProps> = ({ current, fieldLabel, onRename, onClose }) => {
  const styles = useStyles();
  const { rename } = useMessages(STUDIO_MESSAGES);
  const [name, setName] = useState(current);
  const [refusal, setRefusal] = useState<RenameRefusal | undefined>(undefined);

  const submit = () => {
    const refused = onRename(name);
    if (refused === undefined) onClose();
    else setRefusal(refused);
  };

  return (
    <Modal
      supportedOrientations={EVERY_ORIENTATION}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Text accessibilityRole="header" style={styles.title}>
            {rename.title(current)}
          </Text>
          <TextInput
            accessibilityLabel={fieldLabel}
            value={name}
            onChangeText={(text) => {
              setName(text);
              setRefusal(undefined);
            }}
            onSubmitEditing={submit}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            style={styles.field}
          />
          {refusal !== undefined && (
            <Text accessibilityRole="alert" style={styles.refusal}>
              {rename[refusal]}
            </Text>
          )}
          <View style={styles.buttons}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
              <Text style={styles.cancel}>{rename.cancel}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={submit} style={styles.button}>
              <Text style={styles.confirm}>{rename.save}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const BACKDROP = 'rgba(0, 0, 0, 0.4)';

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'center',
      padding: spacing.xl,
      backgroundColor: BACKDROP,
    },
    dialog: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.card,
      borderCurve: 'continuous',
      backgroundColor: colors.row,
    },
    title: {
      ...typography.body,
      color: colors.label,
    },
    field: {
      ...typography.body,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      borderRadius: radius.tab,
      borderCurve: 'continuous',
      color: colors.label,
      backgroundColor: colors.cell,
    },
    refusal: {
      ...typography.subhead,
      color: colors.label,
    },
    buttons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: spacing.sm,
    },
    button: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
    },
    cancel: {
      ...typography.body,
      color: colors.accent,
    },
    confirm: {
      ...typography.body,
      color: colors.accent,
    },
  }),
);
