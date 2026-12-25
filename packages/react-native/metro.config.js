/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

'use strict';

/*::
import type {ConfigT} from 'metro-config';
*/

const {getDefaultConfig} = require('@react-native/metro-config');
const {mergeConfig} = require('metro-config');
const path = require('node:path');
// $FlowFixMe[untyped-import] The apps load this file without a build step.
const {withHostPlatforms} = require('./scripts/host-platform/metro');

/**
 * This cli config is needed for development purposes, e.g. for running
 * integration tests during local development or on CI services.
 */
const config = {
  // Make Metro able to resolve required packages that might be imported from /packages/react-native
  watchFolders: [
    path.resolve(__dirname, '../../node_modules'),
    path.resolve(__dirname, '../asset-utils'),
    path.resolve(__dirname, '../normalize-color'),
    path.resolve(__dirname, '../polyfills'),
    path.resolve(__dirname, '../react-native-android'),
    path.resolve(__dirname, '../react-native-ios'),
    path.resolve(__dirname, '../react-native-macos'),
    path.resolve(__dirname, '../virtualized-lists'),
  ],
  resolver: {
    blockList: [/buck-out/, /sdks\/hermes/],
    extraNodeModules: {
      'react-native': __dirname,
    },
    platforms: ['ios', 'macos', 'android'],
  },
};

const mergedConfig /*: ConfigT */ = withHostPlatforms(
  mergeConfig(getDefaultConfig(__dirname), config),
  {platforms: {macos: 'react-native-macos'}},
);

module.exports = mergedConfig;
