import { describe, expect, it } from '@jest/globals';

import { PRESETS } from '@/presets/catalog';
import { COMPOSED_SONGS, composedSongTitle } from '@/presets/composedSongs';

import { presetCode } from '../support/presets';

/** FNV-1a over the code's characters: short to pin, and any changed note changes it. */
const fingerprint = (code: string): string => {
  let hash = 0x811c9dc5;
  for (let at = 0; at < code.length; at += 1) {
    hash ^= code.charCodeAt(at);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
};

/**
 * What each composed song's code fingerprints to. The list keeps only a recipe for these songs,
 * so a change to the composer would quietly change songs people already know. When that is
 * meant, the new fingerprint goes here, with the reason in the commit.
 */
const FINGERPRINTS: Readonly<Record<string, string>> = {
  'corner-store-cipher': '63cc345d',
  brickwork: 'cf8ceb31',
  'midnight-stoop': 'c1673287',
  'dusty-crates': 'e5ea00d2',
  'glass-penthouse': '089770a3',
  'silk-smoke': '6284629e',
  'ice-bells': '8eb198b0',
  'pluck-at-3-am': '3fbd0e1b',
  'cold-concrete': '3ca7cd0c',
  'sirens-at-six': 'da0e1ce4',
  'fog-over-the-estate': '9b3262fa',
  'black-ice-piano': '3733482e',
  'rainy-window-homework': 'bb9514fa',
  'sunday-music-box': 'd7e752b4',
  'tea-gone-cold': 'bc3a35d8',
  'kalimba-clouds': 'e34dbdc8',
  'midnight-drift': 'c8b7bb38',
  'tokyo-underpass': '206b97f4',
  'memphis-fog': 'f0e97689',
  'handbrake-turn': 'ea553751',
  'velvet-hours': '9df3ce0c',
  'slow-burn-letters': '6cd591b8',
  'neon-candlelight': '7453eece',
  'rain-on-velvet': '41b9c18b',
  'fuego-lento': '854a5355',
  'marimba-en-la-playa': '3bb308d8',
  'luna-llena': 'e60ff07d',
  'calle-caliente': '3e9fce7f',
  'lagos-sunrise': '8cd058a6',
  'marimba-market': '1843081d',
  'kalimba-steps': '30cae60a',
  'steel-pan-promise': '54dd30ba',
  'log-drum-sunset': '99a102e0',
  'sax-on-the-rooftop': '321e3565',
  'vibes-at-the-braai': '2deaeef5',
  'shaker-season': '521891a3',
  'island-bounce': 'be629272',
  'steel-yard': 'c61a532e',
  'flute-riddim': 'bd3d4d6e',
  'bell-tower-riddim': 'de5e8ee9',
  'sax-by-the-sea': 'fa287f02',
  'vibraphone-veranda': '88763c87',
  'flute-and-feather': '351ca0fa',
  'nylon-afternoon': 'a199d1fb',
  'brass-on-the-hill': '28bf38f0',
  'one-drop-rain': '4cbeab07',
  'organ-skank': '363eaccb',
  'yard-sax': 'a65f2e13',
  'pluck-the-night': 'dea15e88',
  'glass-bells': '5cf24274',
  'piano-hands-up': 'bf6f222a',
  'late-train-home': '81ffaff9',
  'concrete-pulse': '98d1c9d9',
  'circuit-breaker': 'bf6c9e8f',
  'acid-basement': '7313742c',
  'pixel-factory': '6b78bdab',
  'cloud-ceiling': '99edb6b7',
  'supersonic-dawn': 'ed21ab32',
  'lighthouse-keeper': '0b4dd01c',
  'euphoria-gate': '5ec9cccd',
  'reese-runner': '2792109e',
  'liquid-glass': '2d816cce',
  'bell-rush': '4f7b149a',
  'night-bus-174': '1967e2e6',
  'fault-line': '1fc022f3',
  'wobble-bells': '4dc9f087',
  'titan-steps': '89c0227f',
  'black-hole-choir': '254fd6e2',
  'two-step-bells': '6052aac8',
  'organ-skip': '249d26e8',
  'pirate-frequency': 'd3b34993',
  'rooftop-shuffle': '86eb8148',
  'candy-clouds': 'c0544d96',
  '8-bit-heartbeat': '5476967a',
  'kalimba-bloom': 'b6c4e159',
  'starlight-chop': '21b284a4',
  'chrome-sunset': '91853b3e',
  'arcade-midnight': 'e4c6740b',
  'neon-boulevard': '6b425e33',
  'laser-grid': '12fd5910',
  'dungeon-crawl': '78b23d6f',
  'coin-rush': '93f5d16c',
  'boss-battle': '1b95f466',
  'extra-life': '5928ba40',
  'origami-hearts': 'a6102458',
  'summer-signal': '73c79368',
  'gold-confetti': 'dc5277ac',
  'flute-postcard': 'b3401330',
  'mirror-ball-sax': '4e785d3a',
  'clavinet-strut': 'ef0566e3',
  'string-fever': '8885c4b5',
  'brass-boogie': '4fed464b',
  'long-white-line': 'e27dcdaa',
  'garage-organ': 'c0d8f9d3',
  'highway-saw': '36dbb671',
  'amp-feedback': '67c920bf',
  'blue-room-sax': '0b67c6bf',
  'flute-swing': 'fb899fc2',
  'midnight-trio': 'ed12e620',
  'brass-club': '02a6bf96',
  'the-last-bastion': '935277fe',
  'northern-kingdom': 'c2dfcafb',
  'choir-of-ashes': '36f97182',
  'flight-over-mountains': '6a36b62e',
};

const COMPOSED = PRESETS.flatMap((preset) =>
  'recipe' in preset ? [[preset.id, presetCode(preset)] as const] : [],
);

describe('the composed songs', () => {
  it('are each pinned here, and nothing pinned is gone', () => {
    expect(COMPOSED.map(([id]) => id).sort()).toEqual(Object.keys(FINGERPRINTS).sort());
  });

  it.each(COMPOSED)('%s is written as it was', (id, code) => {
    expect(fingerprint(code)).toBe(FINGERPRINTS[id]);
  });
});

describe('composedSongTitle', () => {
  it('names the song a genre and a seed make, when it is one of the composed songs', () => {
    expect(composedSongTitle('amapiano', 32)).toBe('Sax on the Rooftop');
    for (const { title, genre, seed } of COMPOSED_SONGS) {
      expect(composedSongTitle(genre, seed)).toBe(title);
    }
  });

  it('names nothing for any other seed', () => {
    expect(composedSongTitle('amapiano', 2)).toBeUndefined();
  });
});
