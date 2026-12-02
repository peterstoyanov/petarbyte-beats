import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CoachAction } from '@/domain/coach/coachCommands';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CoachWords } from './CoachWords';
import type { ChatMessage } from './useCoachChat';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type CoachMessageProps = {
  readonly message: ChatMessage;
  readonly onAction: (action: CoachAction) => void;
};

/** One message of the chat: the person's question on the right, the coach's answer on the left. */
export const CoachMessage: FC<CoachMessageProps> = memo(({ message, onAction }) => {
  const styles = useStyles();
  if (message.from === 'person') {
    return (
      <View style={[styles.bubble, styles.person]}>
        <Text selectable style={styles.personText}>
          {message.text.join('\n')}
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.bubble, styles.coach]}>
      {message.title !== undefined && (
        <Text accessibilityRole="header" style={styles.title}>
          {message.title}
        </Text>
      )}
      <CoachWords text={message.text} />
      {message.actions.length > 0 && (
        <View style={styles.actions}>
          {message.actions.map((action) => (
            <ActionButton key={action.label} action={action} onAction={onAction} />
          ))}
        </View>
      )}
    </View>
  );
});
CoachMessage.displayName = 'CoachMessage';

type ActionButtonProps = {
  readonly action: CoachAction;
  readonly onAction: (action: CoachAction) => void;
};

const ActionButton: FC<ActionButtonProps> = ({ action, onAction }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onAction(action)}
      style={({ pressed }) => [
        styles.action,
        action.isPrimary === true && styles.primary,
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.actionLabel, action.isPrimary === true && styles.primaryLabel]}>
        {action.label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    bubble: {
      gap: spacing.sm,
      maxWidth: '90%',
      padding: spacing.md,
      borderRadius: radius.card,
      borderCurve: 'continuous',
    },
    person: {
      alignSelf: 'flex-end',
      backgroundColor: colors.accent,
    },
    personText: {
      ...typography.callout,
      color: colors.onAccent,
    },
    coach: {
      alignSelf: 'flex-start',
      backgroundColor: colors.row,
    },
    title: {
      ...typography.callout,
      color: colors.label,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    action: {
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      borderRadius: radius.tab,
      borderCurve: 'continuous',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.accent,
    },
    primary: {
      backgroundColor: colors.accent,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    actionLabel: {
      ...typography.subhead,
      color: colors.accent,
    },
    primaryLabel: {
      color: colors.onAccent,
    },
  }),
);
