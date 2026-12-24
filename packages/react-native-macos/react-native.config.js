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

// Expo apps do not have the community CLI. Expo autolinking reads only `dependency`.

function findApplePlatform() {
  try {
    const paths = [process.cwd()];
    const ios = require.resolve('@react-native-community/cli-platform-ios', {
      paths,
    });
    return require.resolve('@react-native-community/cli-platform-apple', {
      paths: [ios],
    });
  } catch {
    return null;
  }
}

function getPlatforms() {
  const applePath = findApplePlatform();
  if (applePath == null) {
    return {};
  }
  // $FlowFixMe[unsupported-syntax]
  const apple = require(applePath);
  const macos = {platformName: 'macos'};
  return {
    macos: {
      projectConfig: apple.getProjectConfig(macos),
      dependencyConfig: apple.getDependencyConfig(macos),
    },
  };
}

module.exports = {
  // The Podfile script installs the pods of this package.
  dependency: {platforms: {android: null, ios: null, macos: null}},
  platforms: getPlatforms(),
};
