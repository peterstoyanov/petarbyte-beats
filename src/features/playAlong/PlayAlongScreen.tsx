import { useCallback, useEffect, useMemo, useState, type FC } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlayer } from '@/audio/player/PlayerProvider';
import { workTitle, type ClassicTheme } from '@/domain/classics/classics';
import { layOutKeyboard } from '@/domain/play/keyboard';
import { keysChannel, keysSong } from '@/domain/play/take';
import type { PlayAlongBest } from '@/domain/playAlong/bests';
import { chartOf, keysOfChart, SPEEDS, type Speed } from '@/domain/playAlong/chart';
import { scoreOf, type Game, type GameMode, type GameScore } from '@/domain/playAlong/game';
import { DEFAULT_VELOCITY } from '@/domain/song/defaults';
import type { InstrumentChannel } from '@/domain/song/types';
import { soundGroup, type InstrumentId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';
import { StarShape } from '@/features/classics/Stars';
import { InstrumentChoice } from '@/features/instrument/InstrumentChoice';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { Lanes } from '@/features/play/Lanes';
import { PlayKeyboard } from '@/features/play/PlayKeyboard';
import { reportProblem } from '@/platform/reportProblem';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE, HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { ChoiceChips } from '@/ui/ChoiceChips';

import { FallingNotes } from './FallingNotes';
import { PLAY_ALONG_MESSAGES } from './playAlongMessages';
import { usePlayAlong, type Feedback } from './usePlayAlong';

/** A white key about as wide as a fingertip needs, so the phone's width sets how many fit. */
const IDEAL_WHITE_WIDTH = 46;
/** The keys take this share of the screen's height, more when the phone lies on its side. */
const KEYS_SHARE = { portrait: 0.3, landscape: 0.42 } as const;
const TALLEST_KEYS = 260;
const MODES: readonly GameMode[] = ['wait', 'in-time'];
const PERCENT = 100;
const RESULT_STAR_SIZE = 34;
const BEST_STAR_SIZE = 16;
const HIT_LINE_HEIGHT = 2;
/** A soft light rising from the hit line, so the place to land reads at a glance. */
const HIT_GLOW_HEIGHT = 56;
const MOST_STARS = 3;
const ENTER_MS = 180;

/** What came of a game, kept to show until the next. */
type Result = {
  readonly mode: GameMode;
  readonly score: GameScore;
  readonly isNewBest: boolean;
};

type PlayAlongScreenProps = {
  readonly theme: ClassicTheme;
  readonly best: PlayAlongBest | undefined;
  /** Keeps a game played in time when it beats the best, and says whether it did. */
  readonly onKeep: (score: GameScore) => boolean;
  /** Starts a game at once, as a link may ask, rather than asking how first. */
  readonly startsWith?: GameMode;
};

/**
 * One theme to play along: its notes fall to the keys, each to be played as it lands. Before a
 * game, how the music should go and how fast; after it, how it went. The keys play at any time.
 */
export const PlayAlongScreen: FC<PlayAlongScreenProps> = ({ theme, best, onKeep, startsWith }) => {
  const styles = useStyles();
  const look = useTheme();
  const { getPlayer } = usePlayer();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const { locale } = useLanguage();
  const window = useWindowDimensions();
  const [mode, setMode] = useState<GameMode>(startsWith ?? 'wait');
  const [speed, setSpeed] = useState<Speed>(SPEEDS[1]);
  const [channel, setChannel] = useState<InstrumentChannel>(() => keysChannel(theme.instrument));
  const [result, setResult] = useState<Result | undefined>(undefined);
  const chart = useMemo(() => chartOf(theme, speed), [theme, speed]);

  const finish = useCallback(
    (game: Game) => {
      const score = scoreOf(game);
      const isNewBest = game.mode === 'in-time' && onKeep(score);
      setResult({ mode: game.mode, score, isNewBest });
    },
    [onKeep],
  );
  const play = usePlayAlong({ chart, channel, guide: theme.instrument, onDone: finish });
  const hear = (instrument: InstrumentId) => {
    const tried = keysChannel(instrument);
    const first = theme.sounding[0];
    if (first === undefined) return;
    getPlayer()
      .auditionNote({
        song: keysSong(tried),
        channel: tried,
        midi: first.midi,
        velocity: DEFAULT_VELOCITY,
      })
      .catch((error: unknown) => reportProblem('An instrument could not be tried.', error));
  };

  const [width, setWidth] = useState(window.width);
  const isLandscape = window.width > window.height;
  const keysHeight = Math.min(
    TALLEST_KEYS,
    window.height * (isLandscape ? KEYS_SHARE.landscape : KEYS_SHARE.portrait),
  );
  const layout = useMemo(() => {
    const keys = keysOfChart(chart, Math.round(width / IDEAL_WHITE_WIDTH));
    return layOutKeyboard({ ...keys, width, height: keysHeight });
  }, [chart, width, keysHeight]);
  const color = look.soundGroupColors[soundGroup(channel.sound)];

  const begin = (next: GameMode) => {
    setMode(next);
    setResult(undefined);
    play.start(next);
  };

  // A link that asks for a game starts it once, as the screen opens.
  const { start } = play;
  useEffect(() => {
    if (startsWith !== undefined) start(startsWith);
  }, [startsWith, start]);

  const playedCount = play.game.judged.filter((judgement) => judgement !== undefined).length;
  const isPlaying = play.phase === 'playing';

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            numberOfLines={1}
            style={styles.movement}
          >
            {theme.movement}
          </Text>
          <Text
            maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
            numberOfLines={1}
            style={styles.work}
          >
            {workTitle(theme, locale)}
          </Text>
        </View>
        {isPlaying && (
          <View style={styles.meter}>
            <Text
              accessibilityLabel={words.progressSpoken(playedCount, chart.notes.length)}
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
              style={styles.count}
            >
              {playedCount}/{chart.notes.length}
            </Text>
            <Button label={words.stop} spoken={words.stopSpoken} onPress={play.stop} />
          </View>
        )}
      </View>

      <View style={styles.stage}>
        <Lanes layout={layout} />
        <FallingNotes
          notes={chart.notes.slice(play.shown.from, play.shown.to)}
          judged={play.game.judged}
          layout={layout}
          songTime={play.songTime}
          color={color}
          isNamed={play.mode === 'wait'}
        />
        <View
          style={[
            styles.hitGlow,
            { experimental_backgroundImage: `linear-gradient(180deg, transparent, ${color})` },
          ]}
        />
        <View style={[styles.hitLine, { backgroundColor: color }]} />
        {isPlaying && play.game.streak >= 4 && (
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.streak}>
            {words.streak(play.game.streak)}
          </Text>
        )}
        {isPlaying && play.feedback !== undefined && <Judged feedback={play.feedback} />}
        {isPlaying && play.countIn !== undefined && (
          <Animated.Text
            key={play.countIn}
            entering={ZoomIn.duration(ENTER_MS).reduceMotion(ReduceMotion.System)}
            maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
            style={styles.countIn}
          >
            {play.countIn}
          </Animated.Text>
        )}
        {!isPlaying && (
          <ScrollView style={StyleSheet.absoluteFill} contentContainerStyle={styles.overlay}>
            {result === undefined ? (
              <Setup
                best={best}
                mode={mode}
                speed={speed}
                instrumentName={soundLabelIn(channel.sound, locale)}
                instrument={channel.sound}
                onMode={setMode}
                onSpeed={setSpeed}
                onInstrument={(picked) => setChannel(keysChannel(picked))}
                onHear={hear}
                onStart={() => begin(mode)}
              />
            ) : (
              <Results
                result={result}
                onAgain={() => begin(result.mode)}
                onInTime={() => begin('in-time')}
                onChange={() => setResult(undefined)}
              />
            )}
          </ScrollView>
        )}
      </View>

      <View
        style={styles.keys}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      >
        <PlayKeyboard
          layout={layout}
          sounding={play.keys.sounding}
          hinted={play.hinted}
          color={color}
          spoken={words.title}
          onTouchDown={play.keys.touchDown}
          onTouchMove={play.keys.touchMove}
          onTouchUp={play.keys.touchUp}
        />
      </View>
    </SafeAreaView>
  );
};

/** The word for the last key played, rising briefly where the notes land. */
const Judged: FC<{ readonly feedback: Feedback }> = ({ feedback }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const text = feedback.kind === 'wrong' ? words.wrong : words.judgements[feedback.kind];
  return (
    <Animated.Text
      key={feedback.id}
      entering={FadeIn.duration(ENTER_MS).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(ENTER_MS).reduceMotion(ReduceMotion.System)}
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
      style={[
        styles.judged,
        (feedback.kind === 'miss' || feedback.kind === 'wrong') && styles.judgedOff,
      ]}
    >
      {text}
    </Animated.Text>
  );
};

type SetupProps = {
  readonly best: PlayAlongBest | undefined;
  readonly mode: GameMode;
  readonly speed: Speed;
  readonly instrumentName: string;
  readonly instrument: InstrumentChannel['sound'];
  readonly onMode: (mode: GameMode) => void;
  readonly onSpeed: (speed: Speed) => void;
  readonly onInstrument: (instrument: InstrumentChannel['sound']) => void;
  readonly onHear: (instrument: InstrumentChannel['sound']) => void;
  readonly onStart: () => void;
};

/** Before a game: the best so far, how the music goes, how fast, and on what. */
const Setup: FC<SetupProps> = ({
  best,
  mode,
  speed,
  instrumentName,
  instrument,
  onMode,
  onSpeed,
  onInstrument,
  onHear,
  onStart,
}) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  return (
    <View style={styles.panel}>
      <StarRow stars={best?.stars ?? 0} size={BEST_STAR_SIZE} />
      <Text style={styles.small}>
        {best === undefined ? words.notPlayed : words.best(best.stars)}
      </Text>
      <ChoiceChips
        name={words.modesName}
        choices={MODES.map((value) => ({ value, label: words.modes[value] }))}
        selected={mode}
        onSelect={onMode}
        isCentered
      />
      <Text style={styles.about}>{words.modeAbout[mode]}</Text>
      <ChoiceChips
        name={words.speedName}
        choices={SPEEDS.map((value) => ({ value, label: words.speed(value * PERCENT) }))}
        selected={speed}
        onSelect={onSpeed}
        isCentered
      />
      <View style={styles.full}>
        <InstrumentChoice
          name={instrumentName}
          selected={instrument}
          onPick={onInstrument}
          onHear={onHear}
        />
      </View>
      <View style={styles.full}>
        <Button label={words.start} spoken={words.startSpoken} isProminent onPress={onStart} />
      </View>
    </View>
  );
};

type ResultsProps = {
  readonly result: Result;
  readonly onAgain: () => void;
  readonly onInTime: () => void;
  readonly onChange: () => void;
};

/** After a game: its stars and accuracy played in time, or what was learnt while it waited. */
const Results: FC<ResultsProps> = ({ result, onAgain, onInTime, onChange }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const { mode, score, isNewBest } = result;
  const percent = Math.round(score.accuracy * PERCENT);
  const isInTime = mode === 'in-time';
  const counts = isInTime
    ? ([
        [words.counts.perfect, score.perfect],
        [words.counts.good, score.good],
        [words.counts.miss, score.miss],
        [words.counts.bestStreak, score.bestStreak],
      ] as const)
    : ([
        [words.counts.wrongKeys, score.wrongKeys],
        [words.counts.bestStreak, score.bestStreak],
      ] as const);
  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={styles.kicker}>
        {words.resultTitle[mode]}
      </Text>
      {isInTime && <StarRow stars={score.stars} size={RESULT_STAR_SIZE} />}
      {isInTime && (
        <Text
          accessibilityLabel={words.accuracySpoken(percent)}
          maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
          style={styles.accuracy}
        >
          {words.accuracy(percent)}
        </Text>
      )}
      {isNewBest && <Text style={styles.newBest}>{words.newBest}</Text>}
      <View style={styles.counts}>
        {counts.map(([label, value]) => (
          <View key={label} accessible style={styles.countCell}>
            <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.countValue}>
              {value}
            </Text>
            <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.small}>
              {label}
            </Text>
          </View>
        ))}
      </View>
      {!isInTime && <Text style={styles.about}>{words.waitNext}</Text>}
      <View style={styles.full}>
        {isInTime ? (
          <Button label={words.again} isProminent onPress={onAgain} />
        ) : (
          <Button label={words.inTime} isProminent onPress={onInTime} />
        )}
      </View>
      <View style={styles.actions}>
        {!isInTime && <Button label={words.again} onPress={onAgain} />}
        <Button label={words.change} onPress={onChange} />
      </View>
    </View>
  );
};

/** Three stars, the earned ones filled, said as a count. */
const StarRow: FC<{ readonly stars: number; readonly size: number }> = ({ stars, size }) => {
  const styles = useStyles();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  return (
    <View accessible accessibilityLabel={words.starsSpoken(stars)} style={styles.stars}>
      {Array.from({ length: MOST_STARS }, (_, index) => (
        <StarShape key={index} isEarned={index < stars} size={size} />
      ))}
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis, codeFont }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      minHeight: 56,
    },
    titles: {
      flex: 1,
      gap: 2,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.accent,
      textAlign: 'center',
    },
    movement: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.accent,
    },
    work: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    meter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    count: {
      ...typography.subhead,
      fontFamily: codeFont,
      fontVariant: ['tabular-nums'],
      color: colors.secondaryLabel,
    },
    stage: {
      flex: 1,
    },
    hitGlow: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: HIT_GLOW_HEIGHT,
      opacity: 0.16,
    },
    hitLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: HIT_LINE_HEIGHT,
      opacity: 0.8,
    },
    streak: {
      ...typography.footnote,
      position: 'absolute',
      top: spacing.md,
      alignSelf: 'center',
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.secondaryLabel,
    },
    judged: {
      ...typography.body,
      ...emphasis,
      position: 'absolute',
      bottom: spacing.xxl,
      alignSelf: 'center',
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.accent,
    },
    judgedOff: {
      color: colors.secondaryLabel,
    },
    countIn: {
      ...typography.display,
      fontFamily: codeFont,
      position: 'absolute',
      top: '35%',
      alignSelf: 'center',
      color: colors.label,
    },
    overlay: {
      ...READABLE_COLUMN,
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    panel: {
      ...surfaces.panel,
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
    },
    full: {
      alignSelf: 'stretch',
    },
    stars: {
      flexDirection: 'row',
      gap: spacing.xs,
    },
    small: {
      ...typography.footnote,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    about: {
      ...typography.subhead,
      color: colors.label,
      textAlign: 'center',
    },
    accuracy: {
      ...typography.display,
      fontFamily: codeFont,
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    newBest: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.onAccent,
      backgroundColor: colors.accent,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: 4,
      overflow: 'hidden',
    },
    counts: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.lg,
    },
    countCell: {
      alignItems: 'center',
      minWidth: 64,
    },
    countValue: {
      ...typography.body,
      ...emphasis,
      fontFamily: codeFont,
      fontVariant: ['tabular-nums'],
      color: colors.label,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.md,
    },
    keys: {
      width: '100%',
    },
  }),
);
