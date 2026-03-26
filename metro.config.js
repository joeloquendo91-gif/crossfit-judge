const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Stub native modules that tfjs-react-native imports but we don't use
config.resolver.extraNodeModules = {
  'react-native-fs': path.resolve(__dirname, 'stubs/react-native-fs.js'),
};

module.exports = config;
