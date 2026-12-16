import type { LineInfo } from '@/domain/csharp/parseSongCode';
import { drumStepOf } from '@/domain/song/drumSteps';
import type { ChannelId } from '@/domain/song/ids';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';

/** How a line of code lights up while the song plays, as in the web studio. */
export type LineLight =
  /** A drum's pattern of steps: the character of the step playing, and whether it is a hit. */
  | { readonly kind: 'step'; readonly column: number; readonly isHit: boolean }
  /** A note that sounds now; brighter on the step it starts. */
  | { readonly kind: 'note'; readonly channel: ChannelId; readonly isStart: boolean };

/**
 * How a line lights up at the step playing: a drum line at that step, a note line while its note
 * sounds. Only lines of the pattern playing light up; none does while the song is stopped.
 */
export const lineLight = (
  info: LineInfo | undefined,
  text: string,
  playing: PlayingStep | undefined,
): LineLight | undefined => {
  if (info === undefined || playing === undefined) return undefined;
  if (info.kind === 'hits' && info.pattern === playing.patternName) {
    const column = info.stepColumns[playing.step];
    if (column === undefined) return undefined;
    return { kind: 'step', column, isHit: drumStepOf(text.charAt(column)) !== 0 };
  }
  if (info.kind === 'note' && info.pattern === playing.patternName) {
    const sounds = playing.step >= info.step && playing.step < info.step + info.length;
    if (!sounds) return undefined;
    return { kind: 'note', channel: info.channel, isStart: playing.step === info.step };
  }
  return undefined;
};
