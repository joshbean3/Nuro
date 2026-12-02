// ESLint flat config. Architecture rules from docs/ENGINEERING_PLAN.md §3b and §4a.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

const HEX_COLOR = {
  selector: 'Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
  message: 'Use a color token from src/theme/tokens.ts instead of a raw hex value.',
};

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: ['dist/*', 'coverage/*', 'ios/*', 'android/*', '.expo/*', 'expo-env.d.ts'],
  },

  // All app code: haptics only through src/services/haptics.ts; no raw colors.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'expo-haptics',
              message: 'Import haptics from @/services/haptics so every haptic maps to an event.',
            },
            {
              name: '@anthropic-ai/sdk',
              message:
                'The Claude API key never ships in the app. Call the curation endpoint instead (DECISIONS 020).',
            },
          ],
          patterns: [
            {
              group: ['**/server/*', '**/server/**'],
              message: 'Server code never ships in the app (DECISIONS 020).',
            },
          ],
        },
      ],
      'no-restricted-syntax': ['error', HEX_COLOR],
    },
  },

  // The haptics module itself and the theme are the allowed exceptions.
  {
    files: ['src/services/haptics.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['src/theme/**/*.{ts,tsx}'],
    rules: { 'no-restricted-syntax': 'off' },
  },

  // Tests may use inline require() to load modules in isolation (jest.isolateModules).
  {
    files: ['**/__tests__/**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },

  // Domain layer is pure TypeScript: no React, React Native or Expo.
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-*', 'react-native', 'react-native-*', '@react-native/*'],
              message: 'src/domain must stay pure TypeScript (no React or React Native).',
            },
            {
              group: ['expo', 'expo-*', '@expo/*'],
              message: 'src/domain must stay pure TypeScript (no Expo modules).',
            },
            {
              group: ['@/app/*', '@/features/*', '@/ui/*', '@/services/*', '@/data/*'],
              message: 'src/domain cannot depend on outer layers.',
            },
          ],
        },
      ],
    },
  },
]);
