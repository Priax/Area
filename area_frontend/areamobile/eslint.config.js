const reactNativeConfig = require('@react-native/eslint-config/flat');

module.exports = [
  {ignores: ['android/', 'ios/', 'node_modules/', 'coverage/']},
  ...reactNativeConfig,
  {
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/no-unstable-nested-components': ['warn', {allowAsProps: true}],
      'ft-flow/define-flow-type': 'off',
      'ft-flow/use-flow-type': 'off',
    },
  },
  {
    files: ['jest.setup.js'],
    languageOptions: {globals: {jest: 'readonly'}},
  },
];
