import type { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TAKE_ROLES, type TakeRole } from '@/domain/recording/guidedTakes';
import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Waveform } from '@/ui/Waveform';

import { RECORD_MESSAGES } from './recordMessages';
import type { KeptTake } from './useSoundRecording';

type SoundSlotProps = {
  readonly role: TakeRole;
  readonly kept: KeptTake | undefined;
  readonly onListen: (role: TakeRole) => void;
  readonly onMove: (role: TakeRole) => void;
  readonly onRemove: (role: TakeRole) => void;
};

/**
 * One role of the beat: what sound it wants and things that make one, until a take is sorted into
 * it, then the take, to hear, move to the next role or throw away.
 */
export const SoundSlot: FC<SoundSlotProps> = ({ role, kept, onListen, onMove, onRemove }) => {
  const styles = useStyles();
  const words = useMessages(RECORD_MESSAGES);
  const nextRole = TAKE_ROLES[(TAKE_ROLES.indexOf(role) + 1) % TAKE_ROLES.length] ?? role;
  const name = words.roles[role];
  const nextName = words.roles[nextRole];
  return (
    <View style={styles.slot}>
      <View style={styles.heading}>
        <Text style={styles.role}>{name.toUpperCase()}</Text>
        <Text style={styles.title}>{words.wanted[role]}</Text>
      </View>
      {kept === undefined ? (
        <Text style={styles.hint}>{words.hints[role]}</Text>
      ) : (
        <>
          <Waveform waveform={kept.waveform} label={words.waveform} />
          <View style={styles.actions}>
            <Button
              label={words.play}
              spoken={words.playRole(name)}
              onPress={() => onListen(role)}
            />
            <Button
              label={words.moveTo(nextName)}
              spoken={words.moveRole(name, nextName)}
              onPress={() => onMove(role)}
            />
            <Button
              label={words.delete}
              spoken={words.deleteRole(name)}
              isDestructive
              onPress={() => onRemove(role)}
            />
          </View>
        </>
      )}
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    slot: {
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
    },
    role: {
      ...typography.footnote,
      fontWeight: '800',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.accent,
    },
    title: {
      // Wraps under large text instead of running past the card.
      flexShrink: 1,
      ...typography.callout,
      color: colors.label,
    },
    hint: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
  }),
);
