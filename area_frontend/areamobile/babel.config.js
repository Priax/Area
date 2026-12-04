module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    ['module-resolver', {root: ['.'], alias: {'@': '.'}}],
    ['transform-inline-environment-variables', {include: ['API_URL']}],
    'react-native-worklets/plugin',
  ],
};
