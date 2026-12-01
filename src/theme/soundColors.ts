import { soundGroup, type SoundGroup, type SoundId } from '@/domain/sounds/catalog';

import { OS_THEME } from './osTheme';

/**
 * Each group of sounds has the color the web studio's PetarByte OS look gives it, so a channel
 * looks the same in both. Plucked and Winds are the web's color-mix() blends, worked out: Plucked
 * is 55% drums and 45% keys, Winds half synths and half keys.
 */
export const SOUND_GROUP_COLORS = {
  Drums: OS_THEME.hDrums,
  Keys: OS_THEME.hKeys,
  Plucked: '#b8e17b',
  Synths: OS_THEME.hSynths,
  Winds: '#70f0d4',
  Bass: OS_THEME.hBass,
} as const satisfies Record<SoundGroup, string>;

/** The outline of a soloed channel's light, as in the web studio. */
export const SOLO_COLOR = '#fbbf24';

/** A level meter just after its channel clipped, as the web studio's. */
export const HOT_METER_COLOR = '#ef4444';

/** The master's color in the mixer, the web studio's third accent. */
export const MASTER_COLOR = OS_THEME.a3;

/** A lit mute button of the mixer: light gray, so ON_SOUND_COLOR reads on it in either theme. */
export const MUTE_COLOR = '#94a3b8';

export const soundColor = (sound: SoundId): string => SOUND_GROUP_COLORS[soundGroup(sound)];

/** Text on a note in the piano roll: the group colors are light, so it is dark. */
export const ON_SOUND_COLOR = OS_THEME.noteText;

/**
 * The piano roll's keys look like a piano's in either theme, as the web studio's do: light white
 * keys, dark black keys, and dark names on the white keys.
 */
export const PIANO_KEY_COLORS = {
  white: OS_THEME.keyW,
  black: OS_THEME.keyB,
  name: OS_THEME.dim,
} as const;
