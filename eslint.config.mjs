// Code style rules (~/code-stil/code-style.md) for JavaScript, copied from HomeAssistantDev.
// No imports on purpose, so the globally installed ESLint can run it without extra plugins.
export default [
  { ignores: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/vendor/**', '**/*.min.js'] },
  {
    files: ['**/*.{js,mjs,cjs,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      camelcase: ['error', { properties: 'never' }],
      complexity: ['error', { max: 10 }],
      'max-depth': ['error', { max: 3 }],
      'max-len': ['error', { code: 120, ignoreUrls: true, ignoreRegExpLiterals: true }],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'no-empty': 'error',
      'no-magic-numbers': ['error', { ignore: [-1, 0, 1, 2], ignoreArrayIndexes: true, ignoreDefaultValues: true }],
      'no-nested-ternary': 'error',
      'no-unreachable': 'error',
      'no-unused-vars': ['error', { args: 'all', caughtErrors: 'none' }],
    },
  },
];
