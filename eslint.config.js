// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

/**
 * The layers of src/ and what each may import. Dependencies point one way, from the routes down
 * to the domain, so the domain stays plain TypeScript that runs and tests without a device.
 * See ARCHITECTURE.md.
 */
const LAYERS = {
  domain: [],
  platform: [],
  presets: ['domain'],
  audio: ['domain'],
  storage: ['domain', 'theme'],
  theme: ['domain', 'platform', 'storage'],
  features: ['domain', 'audio', 'platform', 'presets', 'storage', 'theme', 'features'],
};

const ALL_LAYERS = [...Object.keys(LAYERS), 'app'];

/** React, React Native and Expo: what the domain must never reach for. */
const RUNTIME_PACKAGES = ['react', 'react-*', 'react-native', 'react-native-*', 'expo', 'expo-*'];

const layerBoundary = ([layer, allowed]) => {
  const forbidden = ALL_LAYERS.filter((other) => other !== layer && !allowed.includes(other));
  const patterns = [
    {
      group: forbidden.map((other) => `@/${other}/*`),
      message: `src/${layer} may import only from: ${[layer, ...allowed].join(', ')}. See ARCHITECTURE.md.`,
    },
  ];
  if (layer === 'domain') {
    patterns.push({
      group: RUNTIME_PACKAGES,
      message:
        'src/domain is plain TypeScript: no React, React Native or Expo. See ARCHITECTURE.md.',
    });
  }
  return {
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: { 'no-restricted-imports': ['error', { patterns }] },
  };
};

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'coverage/*'],
  },
  ...Object.entries(LAYERS).map(layerBoundary),
]);
