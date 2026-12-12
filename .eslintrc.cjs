/* SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 */
/**
 * ESLint covers TypeScript and JavaScript throughout the workspace.
 * `.svelte` components are type-checked and reported by `pnpm check`
 * (svelte-check), which understands Svelte 5 runes; the Svelte ESLint plugin
 * v3 only supports flat config, so the two tools are kept separate.
 */
module.exports = {
  root: true,
  env: { browser: true, es2022: true, node: true },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],
  ignorePatterns: [
    'node_modules/',
    'build/',
    'dist/',
    'docs/',
    '.svelte-kit/',
    'apps/desktop/src-tauri/target/',
    'pnpm-lock.yaml',
  ],
  rules: {
    // AGENTS.md §2: no runtime network, no unsafe HTML injection.
    'no-restricted-properties': [
      'error',
      { object: 'navigator', property: 'sendBeacon', message: 'No runtime network (AGENTS.md §2.1).' },
      { object: 'window', property: 'WebSocket', message: 'No runtime network (AGENTS.md §2.1).' },
      { object: 'window', property: 'EventSource', message: 'No runtime network (AGENTS.md §2.1).' },
      { object: 'globalThis', property: 'fetch', message: 'No runtime network (AGENTS.md §2.1).' },
      { property: 'innerHTML', message: 'Use Svelte markup, not innerHTML (AGENTS.md §2.2).' },
      { property: 'outerHTML', message: 'Use Svelte markup, not outerHTML (AGENTS.md §2.2).' },
    ],
    'no-eval': 'error',
    'no-new-func': 'error',
    eqeqeq: ['error', 'always'],
    'prefer-const': 'error',
    'no-console': ['error', { allow: ['warn', 'error', 'log'] }],
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
  overrides: [
    {
      files: ['e2e/**/*.ts', 'scripts/**/*.mjs', '*.config.ts', 'vitest.config.ts', '.eslintrc.cjs'],
      env: { node: true },
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
      },
    },
  ],
}
