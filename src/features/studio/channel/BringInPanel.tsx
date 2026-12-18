import { useMemo, useState, type FC } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { noteName } from '@/domain/music/notes';
import type { SoundFontPreset } from '@/domain/sounds/soundFont/readSoundFont';
import type { YourSound } from '@/domain/sounds/yourSound';
import type { BringIn, BringInStep } from '@/features/yourSounds/useBringIn';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips, type Choice } from '@/ui/ChoiceChips';
import { Icon } from '@/ui/Icon';
import { Waveform } from '@/ui/Waveform';

const IS_IOS = Platform.OS === 'ios';
const PRESSED_OPACITY = 0.6;
const HEAR_ICON_SIZE = 18;
/** More presets than this, and a search field finds one faster than scrolling. */
const SEARCH_FROM = 12;

const FORMS: readonly Choice<YourSound['form']>[] = [
  { value: 'hit', label: 'A hit' },
  { value: 'instrument', label: 'An instrument' },
];

const FORM_NOTES = {
  hit: 'A drum plays it, tuned by its pitch.',
  instrument: 'Every key plays it, higher or lower.',
} as const satisfies Record<YourSound['form'], string>;

type BringInPanelProps = {
  readonly bringIn: BringIn;
  /** Whether the channel decides the form, so it is not asked for. */
  readonly isFormFixed: boolean;
  readonly onKept: (sound: YourSound) => void;
};

/**
 * Bringing a sound in, in the sound browser's place: what the file holds, heard and named, then
 * added to your sounds. A recording is kept as a hit or as an instrument; a SoundFont offers its
 * instruments to pick one from.
 */
export const BringInPanel: FC<BringInPanelProps> = ({ bringIn, isFormFixed, onKept }) => {
  const { state } = bringIn;
  const keep = () => {
    void bringIn.keep().then((sound) => {
      if (sound !== undefined) onKept(sound);
    });
  };
  switch (state.step) {
    case 'closed':
      return null;
    case 'reading':
      return <Waiting text={`Reading ${state.fileName}`} />;
    case 'keeping':
      return <Waiting text="Adding it to your sounds" />;
    case 'failed':
      return <Failure message={state.message} onTryAnother={bringIn.start} />;
    case 'sound':
      return <SoundForm bringIn={bringIn} state={state} isFormFixed={isFormFixed} onKeep={keep} />;
    case 'soundFont':
      return <SoundFontForm bringIn={bringIn} state={state} onKeep={keep} />;
    default:
      return assertNever(state);
  }
};

const Waiting: FC<{ readonly text: string }> = ({ text }) => {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={styles.centered}>
      <ActivityIndicator color={theme.colors.accent} />
      <Text style={styles.quiet}>{text}</Text>
    </View>
  );
};

const Failure: FC<{ readonly message: string; readonly onTryAnother: () => void }> = ({
  message,
  onTryAnother,
}) => {
  const styles = useStyles();
  return (
    <View accessibilityLiveRegion="polite" style={styles.centered}>
      <Text style={styles.message}>{message}</Text>
      <Button label="Pick another file" onPress={onTryAnother} />
    </View>
  );
};

type SoundFormProps = {
  readonly bringIn: BringIn;
  readonly state: Extract<BringInStep, { step: 'sound' }>;
  readonly isFormFixed: boolean;
  readonly onKeep: () => void;
};

/** A recording: its waveform, kept as a hit or as an instrument on its root key, and its name. */
const SoundForm: FC<SoundFormProps> = ({ bringIn, state, isFormFixed, onKeep }) => {
  const styles = useStyles();
  const { brought, form, rootKey } = state;
  const heardRoot = brought.root?.key;
  return (
    <KeyboardAvoidingView behavior={IS_IOS ? 'padding' : undefined} style={styles.fill}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.fileName}>{state.fileName}</Text>
        <Waveform waveform={brought.waveform} label={`The waveform of ${state.fileName}`} />
        {!isFormFixed && (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Keep it as</Text>
            <ChoiceChips
              name="Keep it as"
              choices={FORMS}
              selected={form}
              onSelect={bringIn.chooseForm}
            />
          </View>
        )}
        <Text style={styles.quiet}>{FORM_NOTES[form]}</Text>
        {form === 'instrument' && (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Its own pitch is on</Text>
            <View style={styles.stepper}>
              <Button label="−" spoken="A semitone lower" onPress={() => bringIn.moveRoot(-1)} />
              <Text accessibilityLiveRegion="polite" style={styles.root}>
                {noteName(rootKey)}
              </Text>
              <Button label="+" spoken="A semitone higher" onPress={() => bringIn.moveRoot(1)} />
            </View>
            <Text style={styles.quiet}>
              {heardRoot === undefined
                ? 'No clear pitch was heard, so it plays as recorded on this key.'
                : heardRoot === rootKey
                  ? 'Heard in the recording, and tuned to it.'
                  : `Heard as ${noteName(heardRoot)}.`}
            </Text>
          </View>
        )}
        <NameField bringIn={bringIn} />
      </ScrollView>
      <Actions onHear={() => bringIn.hear()} onKeep={onKeep} canKeep />
    </KeyboardAvoidingView>
  );
};

type SoundFontFormProps = {
  readonly bringIn: BringIn;
  readonly state: Extract<BringInStep, { step: 'soundFont' }>;
  readonly onKeep: () => void;
};

/** A SoundFont: its instruments to hear and pick one from, and the name to keep it by. */
const SoundFontForm: FC<SoundFontFormProps> = ({ bringIn, state, onKeep }) => {
  const styles = useStyles();
  const [search, setSearch] = useState('');
  const { presets, name } = state.font;
  const shown = useMemo(() => {
    const words = search.trim().toLowerCase();
    return words === ''
      ? presets
      : presets.filter((preset) => preset.name.toLowerCase().includes(words));
  }, [presets, search]);
  const count = `${presets.length} ${presets.length === 1 ? 'instrument' : 'instruments'}`;
  return (
    <KeyboardAvoidingView behavior={IS_IOS ? 'padding' : undefined} style={styles.fill}>
      <View style={styles.fontHeader}>
        <Text style={styles.fileName}>{name === '' ? state.fileName : name}</Text>
        <Text style={styles.quiet}>{count}. Pick one to keep.</Text>
        {presets.length > SEARCH_FROM && (
          <TextInput
            accessibilityLabel="Find an instrument"
            placeholder="Find an instrument"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={styles.input}
          />
        )}
      </View>
      <FlatList
        data={shown}
        keyExtractor={presetKey}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <PresetRow
            preset={item}
            isSelected={item === state.preset}
            onPick={bringIn.choosePreset}
            onHear={bringIn.hear}
          />
        )}
        style={styles.fill}
      />
      {state.preset !== undefined && (
        <View style={styles.nameBar}>
          <NameField bringIn={bringIn} />
        </View>
      )}
      <Actions onHear={() => bringIn.hear()} onKeep={onKeep} canKeep={state.preset !== undefined} />
    </KeyboardAvoidingView>
  );
};

const presetKey = (preset: SoundFontPreset): string =>
  `${preset.bank}:${preset.program}:${preset.name}`;

type PresetRowProps = {
  readonly preset: SoundFontPreset;
  readonly isSelected: boolean;
  readonly onPick: (preset: SoundFontPreset) => void;
  readonly onHear: (preset: SoundFontPreset) => void;
};

const PresetRow: FC<PresetRowProps> = ({ preset, isSelected, onPick, onHear }) => {
  const styles = useStyles();
  const theme = useTheme();
  const ripples = useRipples();
  return (
    <View style={styles.rowFrame}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        android_ripple={ripples.over}
        onPress={() => onPick(preset)}
        style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
      >
        <Text style={[styles.label, isSelected && styles.selected]}>{preset.name}</Text>
        <Text style={styles.program}>
          {preset.bank}·{preset.program}
        </Text>
        {isSelected && (
          <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.check}>
            ✓
          </Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hear ${preset.name}`}
        android_ripple={ripples.over}
        onPress={() => onHear(preset)}
        style={({ pressed }) => [styles.hear, IS_IOS && pressed && styles.pressed]}
      >
        <Icon name="play" color={theme.colors.accent} size={HEAR_ICON_SIZE} />
      </Pressable>
    </View>
  );
};

const NameField: FC<{ readonly bringIn: BringIn }> = ({ bringIn }) => {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>Name</Text>
      <TextInput
        accessibilityLabel="Name"
        value={bringIn.label}
        onChangeText={bringIn.setLabel}
        autoCorrect={false}
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
};

type ActionsProps = {
  readonly onHear: () => void;
  readonly onKeep: () => void;
  readonly canKeep: boolean;
};

const Actions: FC<ActionsProps> = ({ onHear, onKeep, canKeep }) => {
  const styles = useStyles();
  return (
    <View style={styles.actions}>
      <Button label="Hear" onPress={onHear} isDisabled={!canKeep} />
      <View style={styles.fill}>
        <Button label="Add to your sounds" onPress={onKeep} isDisabled={!canKeep} isProminent />
      </View>
    </View>
  );
};

const assertNever = (value: never): never => {
  throw new Error(`Unexpected step: ${JSON.stringify(value)}`);
};

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
    fill: {
      flex: 1,
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.lg,
      padding: spacing.xl,
    },
    form: {
      gap: spacing.lg,
      padding: spacing.lg,
    },
    fontHeader: {
      gap: spacing.sm,
      padding: spacing.lg,
    },
    fileName: {
      ...typography.body,
      color: colors.label,
    },
    message: {
      ...typography.body,
      textAlign: 'center',
      color: colors.label,
    },
    quiet: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    field: {
      gap: spacing.sm,
    },
    fieldLabel: {
      ...typography.footnote,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    stepper: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
    },
    root: {
      ...typography.body,
      minWidth: 48,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    input: {
      ...typography.body,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      borderRadius: radius.tab,
      borderCurve: 'continuous',
      color: colors.label,
      backgroundColor: colors.cell,
    },
    nameBar: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
    },
    rowFrame: {
      flexDirection: 'row',
      alignItems: 'stretch',
      backgroundColor: colors.row,
    },
    row: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.row,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    label: {
      ...typography.body,
      flex: 1,
      color: colors.label,
    },
    selected: {
      color: colors.accent,
    },
    program: {
      ...typography.caption,
      fontVariant: ['tabular-nums'],
      color: colors.tertiaryLabel,
    },
    check: {
      ...typography.body,
      color: colors.accent,
    },
    hear: {
      width: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
