import { useState, type FC } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { EVERY_ORIENTATION } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** Why a name was refused, said as the web studio says it. */
export const RENAME_REFUSALS = {
  invalid: 'A name is one word, of letters, digits and _, not starting with a digit.',
  taken: 'A pattern or a channel already has that name.',
} as const;

export type RenameRefusal = keyof typeof RENAME_REFUSALS;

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
            Rename {current}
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
              {RENAME_REFUSALS[refusal]}
            </Text>
          )}
          <View style={styles.buttons}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={submit} style={styles.button}>
              <Text style={styles.confirm}>Save</Text>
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
