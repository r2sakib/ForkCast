// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // server/ is a Node.js project with its own rules, not part of the app
    ignores: ['dist/*', 'server/**'],
  },
]);
