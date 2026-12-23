// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', '.expo-export-check/*'],
  },
  {
    // `Alert` draws the plain Android system dialog, which ignores the app's design.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Alert'],
              message: 'Use useDialog() from @/contexts/dialog-context.',
            },
          ],
        },
      ],
    },
  },
  {
    // Plain Node tooling and the logic tests run outside the React Native runtime.
    files: ['scripts/**/*.js', 'tests/**/*.ts', 'plugins/**/*.js'],
    languageOptions: {
      globals: {
        Buffer: 'readonly',
        __dirname: 'readonly',
        console: 'readonly',
        process: 'readonly',
      },
    },
  },
]);
