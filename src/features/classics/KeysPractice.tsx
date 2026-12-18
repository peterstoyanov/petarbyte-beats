import { useCallback, useEffect, useMemo, useState, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { ClassicTheme } from '@/domain/classics/classics';
import {
  isReadWell,
  keyRangeOf,
  MAX_READ_MISTAKES,
  NEW_KEY_GAME,
  nextMidi,
  pressKey,
  type KeyGame,
} from '@/domain/classics/keyGame';
import type { MidiNote } from '@/domain/music/notes';
import { feelPress, feelTick } from '@/platform/haptics';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { PianoKeys, type KeyFlash } from './PianoKeys';

/** How long a pressed key shows whether it was right. */
const FLASH_MS = 220;

type KeysPracticeProps = {
  readonly theme: ClassicTheme;
  /** Whether the next key glows, or the notes are read off the staff alone. */
  readonly isGuided: boolean;
  readonly onHear: (midi: MidiNote) => void;
  /** Tells the screen the note to play next, to light it on the staff. */
  readonly onNext: (soundingIndex: number | undefined) => void;
  /** Called when the theme is played to the end well enough for the star. */
  readonly onEarn: () => void;
};

/**
 * The theme played on the piano, note by note. Guided, the next key glows; read, the next note is
 * only lit on the staff, and a few wrong keys still earn the star. Every key sounds, the wrong ones
 * too, so the ear learns along with the eye.
 */
export const KeysPractice: FC<KeysPracticeProps> = ({
  theme,
  isGuided,
  onHear,
  onNext,
  onEarn,
}) => {
  const styles = useStyles();
  const [game, setGame] = useState<KeyGame>(NEW_KEY_GAME);
  const [flash, setFlash] = useState<KeyFlash | undefined>(undefined);
  const { low, high } = useMemo(() => keyRangeOf(theme), [theme]);

  useEffect(() => onNext(game.isDone ? undefined : game.next), [game, onNext]);

  useEffect(() => {
    if (flash === undefined) return;
    const timer = setTimeout(() => setFlash(undefined), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flash]);

  const press = useCallback(
    (midi: MidiNote) => {
      onHear(midi);
      const { game: after, isRight } = pressKey(game, theme, midi);
      if (game.isDone) return;
      setGame(after);
      setFlash((before) => ({ midi, isRight, count: (before?.count ?? 0) + 1 }));
      if (isRight) feelTick();
      else feelPress();
      if (after.isDone && (isGuided || isReadWell(after))) onEarn();
    },
    [game, theme, isGuided, onHear, onEarn],
  );

  const again = useCallback(() => setGame(NEW_KEY_GAME), []);

  return (
    <View style={styles.practice}>
      <Text accessibilityLiveRegion="polite" style={styles.status}>
        {statusOf(game, theme, isGuided)}
      </Text>
      <PianoKeys
        low={low}
        high={high}
        glowing={isGuided ? nextMidi(game, theme) : undefined}
        flash={flash}
        onPress={press}
      />
      {game.isDone && (
        <View style={styles.again}>
          <Button label="Play it again" onPress={again} />
        </View>
      )}
    </View>
  );
};

const statusOf = (game: KeyGame, theme: ClassicTheme, isGuided: boolean): string => {
  const total = theme.sounding.length;
  if (!game.isDone) {
    const lead = isGuided ? 'Play the glowing key.' : 'Play the lit note on the staff.';
    const mistakes = isGuided || game.mistakes === 0 ? '' : ` ${wrongKeys(game.mistakes)} so far.`;
    return `${lead} Note ${game.next + 1} of ${total}.${mistakes}`;
  }
  if (isGuided) return 'Played to the end. The Play star is yours.';
  if (isReadWell(game)) {
    return game.mistakes === 0
      ? 'Read without a wrong key. The Read star is yours.'
      : `Read with ${wrongKeys(game.mistakes)}. The Read star is yours.`;
  }
  return `${wrongKeys(game.mistakes)}. ${MAX_READ_MISTAKES} or fewer earns the Read star.`;
};

const wrongKeys = (count: number): string => (count === 1 ? '1 wrong key' : `${count} wrong keys`);

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    practice: {
      gap: spacing.md,
    },
    status: {
      ...typography.subhead,
      paddingHorizontal: spacing.lg,
      color: colors.secondaryLabel,
    },
    again: {
      paddingHorizontal: spacing.lg,
      alignItems: 'flex-start',
    },
  }),
);
