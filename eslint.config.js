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

/**
 * A file imports from its own folder with './', and from anywhere else in src/ through '@/'. An
 * import then names the layer and feature it reaches, so a dependency between features is as
 * visible as one between layers. Only the files outside src/, such as the piano's recordings in
 * assets/, are reached with '../'.
 */
const PARENT_PATH = {
  regex: '^\\.\\./(?!(\\.\\./)*assets/)',
  message: "Import from outside this folder through '@/', not '../'.",
};

const layerPatterns = (layer, allowed) => {
  const forbidden = ALL_LAYERS.filter((other) => other !== layer && !allowed.includes(other));
  const patterns = [
    PARENT_PATH,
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

const layerBoundaries = [
  ...Object.entries(LAYERS).map(([layer, allowed]) =>
    restrictImports([`src/${layer}/**/*.{ts,tsx}`], layerPatterns(layer, allowed)),
  ),
  restrictImports(['src/app/**/*.{ts,tsx}'], [PARENT_PATH]),
];

/**
 * The conventions the code already keeps, checked so they stay kept. The type-aware rules need the
 * TypeScript program, which is why they cover the TypeScript files only.
 */
const conventions = {
  files: ['src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}', 'store/**/*.ts'],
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
    // Packages first, then the app through '@/', then the file's own folder, each group sorted.
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
        pathGroups: [{ pattern: '@/**', group: 'internal' }],
        pathGroupsExcludedImportTypes: ['builtin'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc', caseInsensitive: true },
      },
    ],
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
