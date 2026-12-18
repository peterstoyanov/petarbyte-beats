import type { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GUIDED_TAKES, TAKE_ROLES, type TakeRole } from '@/domain/recording/guidedTakes';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Waveform } from '@/ui/Waveform';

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
  const wanted = GUIDED_TAKES[role];
  const nextRole = TAKE_ROLES[(TAKE_ROLES.indexOf(role) + 1) % TAKE_ROLES.length] ?? role;
  return (
    <View style={styles.slot}>
      <View style={styles.heading}>
        <Text style={styles.role}>{role.toUpperCase()}</Text>
        <Text style={styles.title}>{wanted.title}</Text>
      </View>
      {kept === undefined ? (
        <Text style={styles.hint}>{wanted.hint}</Text>
      ) : (
        <>
          <Waveform waveform={kept.waveform} label="The waveform of the take" />
          <View style={styles.actions}>
            <Button label="Play" spoken={`Play the ${role}`} onPress={() => onListen(role)} />
            <Button
              label={`To ${nextRole}`}
              spoken={`Move the ${role} to the ${nextRole}`}
              onPress={() => onMove(role)}
            />
            <Button
              label="Delete"
              spoken={`Delete the ${role}`}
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
