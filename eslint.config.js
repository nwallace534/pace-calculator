module.exports = [
  // `dist/` and `coverage/` are generated output; `package/` is a stray
  // npm-pack extraction.
  {
    ignores: ['dist/', 'coverage/', 'package/'],
  },
  ...require('gts'),
  // gts points the TS parser at tsconfig.json, which only includes `src/`.
  // Use tsconfig.eslint.json so test files get type-aware linting too.
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.eslint.json',
      },
    },
  },
  // jest.config.js is a CommonJS module; gts only special-cases its own
  // config files (eslint.config.js, .prettierrc.js).
  {
    files: ['jest.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
    },
  },
];
