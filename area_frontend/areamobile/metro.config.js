const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const ICONS = '@react-native-vector-icons/material-design-icons';

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    resolveRequest: (context, moduleName, platform) =>
      context.resolveRequest(
        context,
        moduleName === ICONS ? `${ICONS}/static` : moduleName,
        platform,
      ),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
