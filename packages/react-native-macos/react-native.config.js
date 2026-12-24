/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @noflow
 * @format
 */

'use strict';

// Adds the platform `macos` to the React Native CLI. The JavaScript for macOS is
// in react-native, so `npmPackageName` is not set.

function findApplePlatform() {
  const paths = [process.cwd()];
  const ios = require.resolve('@react-native-community/cli-platform-ios', {
    paths,
  });
  // $FlowFixMe[unsupported-syntax]
  return require(
    require.resolve('@react-native-community/cli-platform-apple', {
      paths: [ios],
    }),
  );
}

const apple = findApplePlatform();
const macos = {platformName: 'macos'};

module.exports = {
  // The Podfile script installs the pods of this package.
  dependency: {platforms: {android: null, ios: null, macos: null}},
  platforms: {
    macos: {
      projectConfig: apple.getProjectConfig(macos),
      dependencyConfig: apple.getDependencyConfig(macos),
    },
  },
};
