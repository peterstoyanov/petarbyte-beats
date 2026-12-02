const HEX_COLOR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const CHANNEL_MAX = 255;
const HEX_DIGITS = 2;

/**
 * Two colors written as #rrggbb mixed as the web's color-mix(in srgb, first share%, second) mixes
 * them: share is how much of the first, from 0 to 1.
 */
export const mixColors = (first: string, second: string, share: number): string => {
  const a = channelsOf(first);
  const b = channelsOf(second);
  return `#${a
    .map((channel, index) => Math.round(channel * share + (b[index] ?? 0) * (1 - share)))
    .map((channel) => channel.toString(16).padStart(HEX_DIGITS, '0'))
    .join('')}`;
};

const channelsOf = (color: string): number[] => {
  const match = HEX_COLOR.exec(color);
  if (match === null) throw new Error(`Only #rrggbb colors mix, not ${color}.`);
  return match.slice(1).map((hex) => Math.min(CHANNEL_MAX, Number.parseInt(hex, 16)));
};
