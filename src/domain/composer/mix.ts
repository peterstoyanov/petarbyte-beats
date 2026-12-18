import { DEFAULT_MIXER } from '@/domain/song/defaults';
import type { Mixer } from '@/domain/song/types';

import type { DrumRole } from './genre';

/** The instruments of a song, by the part they play. */
export const MELODIC_ROLES = ['bass', 'chords', 'pad', 'lead', 'arp'] as const;

export type MelodicRole = (typeof MELODIC_ROLES)[number];

/**
 * Where each part sits in the mix. The kick and the bass carry the weight; the chords and the pad
 * sit under the lead, further back in the room; the percussion and the arpeggio are set a little
 * to each side so the middle stays clear.
 */
const LEVELS = {
  kick: { volume: 0.85 },
  snare: { volume: 0.65, reverb: 0.1 },
  clap: { volume: 0.45, reverb: 0.15 },
  hat: { volume: 0.35, pan: 0.15 },
  openHat: { volume: 0.28, pan: 0.15 },
  perc: { volume: 0.35, pan: -0.25 },
  crash: { volume: 0.3 },
  riser: { volume: 0.3, reverb: 0.2 },
  bass: { volume: 0.8 },
  chords: { volume: 0.45, reverb: 0.25 },
  pad: { volume: 0.32, reverb: 0.4 },
  lead: { volume: 0.55, reverb: 0.2, delay: 0.15 },
  arp: { volume: 0.32, pan: 0.25, delay: 0.25 },
} as const satisfies Record<DrumRole | MelodicRole, Partial<Mixer>>;

/** The parts that duck under the kick when a genre pumps. */
const PUMPED: ReadonlySet<DrumRole | MelodicRole> = new Set(['bass', 'chords', 'pad', 'arp']);

/** A part's mixer settings, ducking under the kick as much as the genre pumps. */
export const mixerFor = (role: DrumRole | MelodicRole, pump = 0): Mixer => ({
  ...DEFAULT_MIXER,
  ...LEVELS[role],
  sidechain: PUMPED.has(role) ? pump : 0,
});
