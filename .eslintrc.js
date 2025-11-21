// eslint.config.mjs
import antfu from '@antfu/eslint-config';

export default antfu();

// module.exports = {
//   root: true,
//   env: { es2021: true, node: true },
//   parser: '@typescript-eslint/parser',
//   parserOptions: {
//     ecmaVersion: 2021,
//     sourceType: 'module',
//   },
//   plugins: ['@typescript-eslint', 'import', 'prettier'],
//   extends: [
//     'eslint:recommended',
//     'plugin:@typescript-eslint/recommended',
//     'plugin:import/recommended',
//     'plugin:import/typescript',
//     'plugin:prettier/recommended',
//   ],
//   rules: {
//     '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
//     'prettier/prettier': 'error',
//   },
//   settings: {
//     'import/resolver': {
//       typescript: {
//         project: ['tsconfig.json', 'packages/*/tsconfig.json', 'apps/*/tsconfig.json'],
//         alwaysTryTypes: true,
//       },
//     },
//   },
//   overrides: [
//     {
//       files: ['**/*.test.ts', '**/*.test.tsx'],
//       globals: {
//         describe: 'readonly',
//         it: 'readonly',
//         test: 'readonly',
//         expect: 'readonly',
//         beforeAll: 'readonly',
//         afterAll: 'readonly',
//         beforeEach: 'readonly',
//         afterEach: 'readonly',
//       },
//     },
//   ],
// };
