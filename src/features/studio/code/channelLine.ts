import type { LineInfo } from '@/domain/csharp/parseSongCode';
import type { ChannelId, PatternName } from '@/domain/song/ids';

/**
 * The line of the code that says most about a channel in a pattern: a drum's line of steps, or an
 * instrument's first note there, and else the line that makes the channel. Undefined when no line
 * names it, as when the code typed does not yet make it.
 */
export const channelLineIndex = (
  lines: readonly (LineInfo | undefined)[],
  channel: ChannelId,
  pattern: PatternName,
): number | undefined => {
  const playing = lines.findIndex(
    (info) =>
      (info?.kind === 'hits' || info?.kind === 'note') &&
      info.channel === channel &&
      info.pattern === pattern,
  );
  if (playing !== -1) return playing;
  const made = lines.findIndex((info) => info?.kind === 'channel' && info.channel === channel);
  return made === -1 ? undefined : made;
};
