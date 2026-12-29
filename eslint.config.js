import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** @param {number} max */
const size = (max) => ['error', { max, skipBlankLines: true, skipComments: true }];

export default defineConfig(
  globalIgnores(['dist/', '.astro/', 'captures/', 'screenshots/', '.taste-skill/']),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    // `project`, not `projectService`: astro-eslint-parser does not support the latter.
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.astro'],
      },
    },
  },
  astro.configs.recommended,
  { files: ['**/*.js'], languageOptions: { globals: globals.node } },
  {
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'max-lines': size(80),
      'max-lines-per-function': size(40),
      complexity: ['error', 8],
      'max-params': ['error', 4],
      'max-classes-per-file': ['error', 1],
    },
  },
  { files: ['**/*.astro'], rules: { 'max-lines': size(100) } },
  // `types` includes Bun for the tests, but `src` scripts can end up in the browser.
  {
    files: ['src/**/*.ts'],
    rules: { 'no-restricted-globals': ['error', 'Bun', 'process', 'Buffer'] },
  },
  // `describe` callbacks grow with the number of cases.
  { files: ['tests/**/*.ts'], rules: { 'max-lines-per-function': 'off' } },
  // <script> blocks are virtual files outside the TS project, so no type information exists.
  { files: ['**/*.astro/*.{js,ts}'], extends: [tseslint.configs.disableTypeChecked] },
  prettier,
);
