import { soundGroup, type SoundGroup, type SoundId } from '@/domain/sounds/catalog';

/**
 * Each group of sounds has the color the web studio gives it, so a channel looks the same in both.
 * Plucked and Winds are the web's color-mix() blends, worked out.
 */
export const SOUND_GROUP_COLORS = {
  Drums: '#fb923c',
  Keys: '#7dd3fc',
  Plucked: '#c2af92',
  Synths: '#a78bfa',
  Winds: '#92affb',
  Bass: '#f0abfc',
} as const satisfies Record<SoundGroup, string>;

/** The outline of a soloed channel's light, as in the web studio. */
export const SOLO_COLOR = '#fbbf24';

/** A level meter just after its channel clipped, as the web studio's. */
export const HOT_METER_COLOR = '#ef4444';

/** The master's color in the mixer, the web studio's second accent. */
export const MASTER_COLOR = '#22d3ee';

/** A lit mute button of the mixer: light gray, so ON_SOUND_COLOR reads on it in either theme. */
export const MUTE_COLOR = '#94a3b8';

export const soundColor = (sound: SoundId): string => SOUND_GROUP_COLORS[soundGroup(sound)];

/** Text on a note in the piano roll: the group colors are light, so it is dark in either theme. */
export const ON_SOUND_COLOR = '#111827';

/**
 * The piano roll's keys look like a piano's in either theme, as the web studio's do: light white
 * keys, dark black keys, and dark names on the white keys.
 */
export const PIANO_KEY_COLORS = {
  white: '#d9dee8',
  black: '#141822',
  name: '#374151',
} as const;
