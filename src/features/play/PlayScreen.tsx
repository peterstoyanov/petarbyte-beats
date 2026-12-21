import { useCallback, useMemo, useRef, useState, type FC } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlayer } from '@/audio/player/PlayerProvider';
import { THEMES } from '@/domain/classics/classics';
import { keysFor, layOutKeyboard, shiftKeys, type NoteRange } from '@/domain/play/keyboard';
import { keysChannel, keysSong, type PlayedNote } from '@/domain/play/take';
import { DEFAULT_VELOCITY } from '@/domain/song/defaults';
import { formatDuration } from '@/domain/song/timing';
import type { InstrumentChannel, Song } from '@/domain/song/types';
import { INSTRUMENTS, soundGroup, type InstrumentId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import type { YourSound } from '@/domain/sounds/yourSound';
import { yourSoundLabel } from '@/domain/sounds/yourSoundName';
import { InstrumentChoice } from '@/features/instrument/InstrumentChoice';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { PLAY_ALONG_MESSAGES } from '@/features/playAlong/playAlongMessages';
import { reportProblem } from '@/platform/reportProblem';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { Lanes } from './Lanes';
import { NoteTrail, riseMs, TRAIL_SPEED, type TrailNote } from './NoteTrail';
import { PlayKeyboard } from './PlayKeyboard';
import { PLAY_MESSAGES } from './playMessages';
import { usePlayKeys, type Voice } from './usePlayKeys';
import { useTake, type TakeState } from './useTake';

/** A white key about as wide as a fingertip needs, so the phone's width sets how many show. */
const IDEAL_WHITE_WIDTH = 46;
const FEWEST_WHITES = 7;
const MOST_WHITES = 22;
/** The keys take this share of the screen's height, more when the phone lies on its side. */
const KEYS_SHARE = { portrait: 0.34, landscape: 0.5 } as const;
const TALLEST_KEYS = 300;
/** Where the keys start before the person moves them, and the instrument first played. */
const FIRST_INSTRUMENT: InstrumentId = 'piano';
/** The range a sound of your own is played over: its stand-in, the piano, plays wider. */
const YOUR_SOUND_RANGE: NoteRange = { lowest: 36, highest: 96 };
/** The note an instrument is tried on in the list: middle C. */
const TRIED_NOTE = 60;
const RECORD_BUTTON_SIZE = 64;
const RECORD_MARK_SIZE = 26;
const STOP_MARK_SIZE = 22;
const MS_PER_SECOND = 1000;
const PRESSED_SCALE = 0.94;
const IS_IOS = Platform.OS === 'ios';

type PlayScreenProps = {
  /** Opens what was played in the studio, as a song of one channel. */
  readonly onOpenInStudio: (channel: InstrumentChannel, notes: readonly PlayedNote[]) => void;
  /** Opens Play along, where a theme's notes fall to the keys. */
  readonly onPlayAlong: () => void;
};

/**
 * Only the keys, on any instrument: a piano across the width of the screen, played with as many
 * fingers as fit, the notes rising above it as light. A take records what is played, to hear back
 * and to open in the studio.
 */
export const PlayScreen: FC<PlayScreenProps> = ({ onOpenInStudio, onPlayAlong }) => {
  const styles = useStyles();
  const theme = useTheme();
  const words = useMessages(PLAY_MESSAGES);
  const { locale } = useLanguage();
  const { getPlayer } = usePlayer();
  const window = useWindowDimensions();
  const [channel, setChannel] = useState<InstrumentChannel>(() => keysChannel(FIRST_INSTRUMENT));
  const song = useMemo(() => keysSong(channel), [channel]);
  const range: NoteRange =
    channel.recording === undefined ? INSTRUMENTS[channel.sound] : YOUR_SOUND_RANGE;

  const [width, setWidth] = useState(window.width);
  const [trailHeight, setTrailHeight] = useState(0);
  const isLandscape = window.width > window.height;
  const keysHeight = Math.min(
    TALLEST_KEYS,
    window.height * (isLandscape ? KEYS_SHARE.landscape : KEYS_SHARE.portrait),
  );
  const whiteCount = Math.min(
    MOST_WHITES,
    Math.max(FEWEST_WHITES, Math.round(width / IDEAL_WHITE_WIDTH)),
  );
  const [chosenLowest, setLowest] = useState<number | undefined>(undefined);
  const lowest =
    chosenLowest === undefined
      ? keysFor(range, whiteCount)
      : shiftKeys(chosenLowest, 0, whiteCount, range);
  const layout = useMemo(
    () => layOutKeyboard({ lowest, whiteCount, width, height: keysHeight }),
    [lowest, whiteCount, width, keysHeight],
  );

  const { keys, recorder, trail } = useTakeWithTrail({ song, channel, trailHeight });
  // The hint goes for good with the first note, and comes back only with the screen.
  const [hasPlayed, setHasPlayed] = useState(false);
  if (!hasPlayed && trail.length > 0) setHasPlayed(true);
  const color = theme.soundGroupColors[soundGroup(channel.sound)];
  const name =
    channel.recording === undefined
      ? soundLabelIn(channel.sound, locale)
      : yourSoundLabel(channel.recording);

  const pick = (next: InstrumentChannel) => {
    keys.releaseAll();
    setChannel(next);
    setLowest(undefined);
  };
  const tryOn = (tried: InstrumentChannel) => {
    getPlayer()
      .auditionNote({
        song: keysSong(tried),
        channel: tried,
        midi: TRIED_NOTE,
        velocity: DEFAULT_VELOCITY,
      })
      .catch((error: unknown) => reportProblem('An instrument could not be tried.', error));
  };
  const asYours = (sound: YourSound): InstrumentChannel => ({
    ...keysChannel(FIRST_INSTRUMENT),
    recording: sound.name,
    ...(sound.form === 'instrument' ? { releaseSeconds: sound.releaseSeconds } : {}),
  });
  const shift = (octaves: number) => setLowest(shiftKeys(lowest, octaves, whiteCount, range));
  const canGoLower = shiftKeys(lowest, -1, whiteCount, range) !== lowest;
  const canGoHigher = shiftKeys(lowest, 1, whiteCount, range) !== lowest;

  const { state } = recorder;

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <View style={styles.top}>
        <PlayAlongEntry onPress={onPlayAlong} />
        <InstrumentChoice
          name={name}
          {...(channel.recording === undefined ? { selected: channel.sound } : {})}
          onPick={(instrument) => pick(keysChannel(instrument))}
          onHear={(instrument) => tryOn(keysChannel(instrument))}
          yours={{
            ...(channel.recording === undefined ? {} : { selected: channel.recording }),
            onPick: (sound) => pick(asYours(sound)),
            onHear: (sound) => tryOn(asYours(sound)),
          }}
        />
      </View>

      <View
        style={styles.stage}
        onLayout={(event: LayoutChangeEvent) => setTrailHeight(event.nativeEvent.layout.height)}
      >
        <Lanes layout={layout} />
        <NoteTrail notes={trail} layout={layout} height={trailHeight} color={color} />
        <TakeStatus state={state} />
        {!hasPlayed && state.status === 'idle' && (
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.hint}>
            {words.hint}
          </Text>
        )}
      </View>

      <View style={styles.transport}>
        <Button
          label={words.octaveDown}
          spoken={words.octaveDownSpoken}
          isDisabled={!canGoLower}
          onPress={() => shift(-1)}
        />
        <RecordButton
          isRecording={state.status === 'recording'}
          onPress={state.status === 'recording' ? recorder.stop : recorder.record}
        />
        <Button
          label={words.octaveUp}
          spoken={words.octaveUpSpoken}
          isDisabled={!canGoHigher}
          onPress={() => shift(1)}
        />
      </View>
      {state.status === 'kept' && state.notes.length > 0 && (
        <View style={styles.takeActions}>
          <Button
            label={recorder.isListening ? words.stopListening : words.listen}
            spoken={recorder.isListening ? words.stopListeningSpoken : words.listenSpoken}
            onPress={() =>
              recorder.isListening ? recorder.stopListening(keys) : recorder.listen(keys)
            }
          />
          <Button
            label={words.openInStudio}
            onPress={() => {
              recorder.stopListening(keys);
              onOpenInStudio(channel, state.notes);
            }}
          />
        </View>
      )}

      <View
        style={styles.keys}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      >
        <PlayKeyboard
          layout={layout}
          sounding={keys.sounding}
          color={color}
          spoken={words.keysSpoken}
          onTouchDown={keys.touchDown}
          onTouchMove={keys.touchMove}
          onTouchUp={keys.touchUp}
        />
      </View>
    </SafeAreaView>
  );
};

/** The way into Play along: the same keys, with a theme's notes falling to them. */
const PlayAlongEntry: FC<{ readonly onPress: () => void }> = ({ onPress }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.along, IS_IOS && pressed && styles.pressed]}
    >
      <View style={styles.alongText}>
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.alongTitle}>
          {words.entry}
        </Text>
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.alongAbout}>
          {words.entryAbout(THEMES.length)}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
};

type TakeWithTrailSpec = {
  readonly song: Song;
  readonly channel: InstrumentChannel;
  readonly trailHeight: number;
};

/** The keys, the take that records them, and the trail of light they leave, kept in step. */
const useTakeWithTrail = ({ song, channel, trailHeight }: TakeWithTrailSpec) => {
  const recorder = useTake();
  const [trail, setTrail] = useState<readonly TrailNote[]>([]);
  const startedAt = useRef(new Map<number, number>());
  const { keyDown, keyUp } = recorder;

  const onStart = useCallback(
    (voice: Voice) => {
      startedAt.current.set(voice.id, performance.now());
      keyDown(voice.midi);
      setTrail((shown) => [...shown, { id: voice.id, midi: voice.midi, isHeld: true }]);
    },
    [keyDown],
  );
  const onEnd = useCallback(
    (voice: Voice) => {
      keyUp(voice.midi);
      const heldMs = performance.now() - (startedAt.current.get(voice.id) ?? performance.now());
      startedAt.current.delete(voice.id);
      setTrail((shown) =>
        shown.map((note) => (note.id === voice.id ? { ...note, isHeld: false } : note)),
      );
      // The light is let go once it has risen out of sight.
      const barHeight = Math.min(trailHeight, (heldMs / MS_PER_SECOND) * TRAIL_SPEED);
      setTimeout(
        () => setTrail((shown) => shown.filter((note) => note.id !== voice.id)),
        riseMs(trailHeight, barHeight),
      );
    },
    [keyUp, trailHeight],
  );
  const keys = usePlayKeys({ song, channel, onStart, onEnd });
  return { keys, recorder, trail };
};

/** What the take holds, or that it is recording, quietly over the space above the keys. */
const TakeStatus: FC<{ readonly state: TakeState }> = ({ state }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_MESSAGES);
  if (state.status === 'idle') return null;
  const text =
    state.status === 'recording'
      ? words.recording(formatDuration(state.seconds))
      : state.notes.length === 0
        ? words.empty
        : words.take(state.notes.length, formatDuration(state.seconds));
  return (
    <Text
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
      style={[styles.status, state.status === 'recording' && styles.statusRecording]}
    >
      {text}
    </Text>
  );
};

type RecordButtonProps = {
  readonly isRecording: boolean;
  readonly onPress: () => void;
};

/** The one round button: a red dot to record, a square to stop, as on every recorder. */
const RecordButton: FC<RecordButtonProps> = ({ isRecording, onPress }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_MESSAGES);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isRecording ? words.stopSpoken : words.recordSpoken}
      onPress={onPress}
      style={({ pressed }) => [styles.record, IS_IOS && pressed && styles.pressed]}
    >
      <View style={isRecording ? styles.stopMark : styles.recordMark} />
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    top: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      gap: spacing.sm,
    },
    along: {
      ...surfaces.panel,
      ...surfaces.glow,
      borderColor: colors.accent,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    alongText: {
      flex: 1,
      gap: 2,
    },
    alongTitle: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    alongAbout: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    chevron: {
      ...typography.body,
      color: colors.accent,
    },
    stage: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'center',
      paddingTop: spacing.lg,
    },
    status: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
      textAlign: 'center',
      paddingHorizontal: spacing.lg,
    },
    hint: {
      ...typography.subhead,
      position: 'absolute',
      bottom: spacing.xl,
      left: spacing.lg,
      right: spacing.lg,
      textAlign: 'center',
      color: colors.secondaryLabel,
    },
    statusRecording: {
      color: colors.destructive,
    },
    transport: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    takeActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.md,
      paddingBottom: spacing.sm,
    },
    keys: {
      width: '100%',
    },
    record: {
      width: RECORD_BUTTON_SIZE,
      height: RECORD_BUTTON_SIZE,
      minWidth: MIN_TOUCH_TARGET,
      borderRadius: RECORD_BUTTON_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: colors.outline,
      backgroundColor: colors.raised,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    recordMark: {
      width: RECORD_MARK_SIZE,
      height: RECORD_MARK_SIZE,
      borderRadius: RECORD_MARK_SIZE / 2,
      backgroundColor: colors.destructive,
    },
    stopMark: {
      width: STOP_MARK_SIZE,
      height: STOP_MARK_SIZE,
      borderRadius: 4,
      backgroundColor: colors.destructive,
    },
  }),
);
