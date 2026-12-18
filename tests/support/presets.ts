import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { PRESETS, type Preset } from '@/presets/catalog';
import { openPreset } from '@/presets/openPreset';

/** A built-in song's code: as it is written out, or as the studio writes a composed song. */
export const presetCode = (preset: Preset): string =>
  'code' in preset ? preset.code : writeSongCode(openPreset(preset));

/** Every built-in song's id, with its code. */
export const PRESET_CODES: readonly (readonly [string, string])[] = PRESETS.map((preset) => [
  preset.id,
  presetCode(preset),
]);

/** The songs written out as code, shared with the web studio, with their code. */
export const WRITTEN_CODES: readonly (readonly [string, string])[] = PRESETS.flatMap((preset) =>
  'code' in preset ? [[preset.id, preset.code] as const] : [],
);
