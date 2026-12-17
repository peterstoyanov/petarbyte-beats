import { useEffect, type FC } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { plainTextOf, type CoachText } from '@/domain/coach/coachText';
import { CoachWords } from '@/features/studio/coach/CoachWords';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { FloppyArt } from './FloppyArt';
import type { Floppy, FloppySpeech } from './useFloppy';

/** He is as large as on the web on a phone. */
const ART_WIDTH = 60;
const ART_HEIGHT = 66;
const BUBBLE_WIDTH = 280;
const NAME = 'Floppy';

const WORDS = {
  offer: ['**Hey!** Want me to show you how to make a beat? Two minutes, no experience needed.'],
  menu: ['**Hi!** What shall we do?'],
} as const satisfies Record<FloppySpeech, CoachText>;

type FloppyHelperProps = {
  readonly floppy: Floppy;
  readonly onFirstBeat: () => void;
  readonly onAsk: () => void;
  /** Left out for those who came for the music alone, who are not shown the code. */
  readonly onWriteCode?: (() => void) | undefined;
  readonly onOpenBook: () => void;
};

/** Floppy in the corner of the studio, and what he says above him. */
export const FloppyHelper: FC<FloppyHelperProps> = ({
  floppy,
  onFirstBeat,
  onAsk,
  onWriteCode,
  onOpenBook,
}) => {
  const styles = useStyles();
  const { speech } = floppy;
  useEffect(() => {
    if (speech !== undefined) {
      AccessibilityInfo.announceForAccessibility(`${NAME}: ${plainTextOf(WORDS[speech])}`);
    }
  }, [speech]);

  const close = speech === 'offer' ? () => floppy.answer(false) : floppy.hush;
  const andHush = (action: () => void) => () => {
    floppy.hush();
    action();
  };

  return (
    <View pointerEvents="box-none" style={styles.corner}>
      {speech !== undefined && (
        <View style={styles.bubble}>
          <View style={styles.bubbleHeader}>
            <Text style={styles.name}>{NAME.toUpperCase()}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={close}
              style={styles.closeTarget}
            >
              <Text style={styles.close}>×</Text>
            </Pressable>
          </View>
          <CoachWords text={WORDS[speech]} />
          <View style={styles.buttons}>
            {speech === 'offer' ? (
              <>
                <Button label="Show me" onPress={() => floppy.answer(true)} />
                <Button label="Not now" onPress={() => floppy.answer(false)} />
              </>
            ) : (
              <>
                <Button label="Make my first beat" onPress={andHush(onFirstBeat)} />
                <Button label="Ask a question" onPress={andHush(onAsk)} />
                {onWriteCode !== undefined && (
                  <Button label="Write it in code" onPress={andHush(onWriteCode)} />
                )}
                <Button label="Read the book" onPress={andHush(onOpenBook)} />
              </>
            )}
          </View>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${NAME}, the helper: ask for help`}
        onPress={floppy.tap}
        style={styles.floppy}
      >
        <FloppyArt width={ART_WIDTH} height={ART_HEIGHT} />
      </Pressable>
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    corner: {
      position: 'absolute',
      right: spacing.sm,
      bottom: spacing.lg,
      alignItems: 'flex-end',
      gap: spacing.sm,
    },
    bubble: {
      width: BUBBLE_WIDTH,
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
      borderColor: colors.outline,
      borderRadius: radius.card,
      boxShadow: '0 18px 50px rgba(0, 0, 0, 0.55)',
    },
    bubbleHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    name: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    closeTarget: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    close: {
      ...typography.body,
      color: colors.secondaryLabel,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    floppy: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
    },
  }),
);
