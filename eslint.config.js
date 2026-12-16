// https://docs.expo.dev/guides/using-eslint/
/* global __dirname */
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
  storage: ['domain'],
  theme: ['domain', 'platform', 'storage'],
  ui: ['theme'],
  features: ['domain', 'audio', 'platform', 'presets', 'storage', 'theme', 'ui'],
};

/**
 * The layers that `layer` reaches, directly or through others. A layer that reaches itself would
 * be a cycle, and a cycle means no layer is below the other.
 */
const reachableFrom = (layer, seen = new Set()) => {
  for (const next of LAYERS[layer] ?? []) {
    if (!seen.has(next)) {
      seen.add(next);
      reachableFrom(next, seen);
    }
  }
  return seen;
};

const cyclicLayer = Object.keys(LAYERS).find((layer) => reachableFrom(layer).has(layer));
if (cyclicLayer !== undefined) {
  throw new Error(`The layers in eslint.config.js form a cycle through src/${cyclicLayer}.`);
}

const ALL_LAYERS = [...Object.keys(LAYERS), 'app'];

/** React, React Native and Expo: what the domain must never reach for. */
const RUNTIME_PACKAGES = ['react', 'react-*', 'react-native', 'react-native-*', 'expo', 'expo-*'];

/** How deep a file sits in its feature's folder: features/look/X is 1, features/look/scenery/X is 2. */
const FEATURE_DEPTHS = [1, 2, 3];

const layerPatterns = (layer, allowed) => {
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
  return patterns;
};

const restrictImports = (files, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

/**
 * A feature reaches another through '@/features/…', never a relative path out of its own folder,
 * so a dependency between features is as visible as one between layers.
 */
const featureBoundaries = (patterns) =>
  FEATURE_DEPTHS.map((depth) =>
    restrictImports(
      [`src/features/${'*/'.repeat(depth)}*.{ts,tsx}`],
      [
        ...patterns,
        {
          group: [`${'../'.repeat(depth)}*`],
          message: "Import another feature through '@/features/…', not a path out of this one.",
        },
      ],
    ),
  );

const layerBoundaries = Object.entries(LAYERS).flatMap(([layer, allowed]) => {
  const patterns = layerPatterns(layer, allowed);
  return layer === 'features'
    ? featureBoundaries(patterns)
    : [restrictImports([`src/${layer}/**/*.{ts,tsx}`], patterns)];
});

/**
 * The conventions the code already keeps, checked so they stay kept. The type-aware rules need the
 * TypeScript program, which is why they cover the TypeScript files only.
 */
const conventions = {
  files: ['src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
  languageOptions: {
    parserOptions: { projectService: true, tsconfigRootDir: __dirname },
  },
  rules: {
    // A promise nobody waits for fails in silence: audio, files and sharing all return them.
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    // Adding a variant to a union breaks the build at every switch that forgets it.
    '@typescript-eslint/switch-exhaustiveness-check': [
      'error',
      { considerDefaultExhaustiveForUnions: true },
    ],
    '@typescript-eslint/no-unnecessary-condition': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-non-null-assertion': 'error',
    '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
    '@typescript-eslint/consistent-type-imports': [
      'error',
      // jest.requireActual<typeof import('…')> is how a mock keeps the real module's types.
      { fixStyle: 'inline-type-imports', disallowTypeAnnotations: false },
    ],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'TSEnumDeclaration',
        message: 'Use a union of string literals: an enum emits code and widens to number.',
      },
    ],
    // Failures go through reportProblem, so there is one place to add crash reporting.
    'no-console': 'error',
    'import/no-default-export': 'error',
  },
};

/**
 * Expo Router finds a screen by its file's default export, declared modules export one, and so
 * does the stand-in for an imported audio file.
 */
const defaultExportsAllowed = {
  files: ['src/app/**/*.tsx', 'src/types/**/*.d.ts', 'tests/setup/audioAssetStub.ts'],
  rules: { 'import/no-default-export': 'off' },
};

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'coverage/*'],
  },
  conventions,
  defaultExportsAllowed,
  ...layerBoundaries,
]);
