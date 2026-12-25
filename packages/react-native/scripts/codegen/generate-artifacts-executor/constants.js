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

const fs = require('node:fs');
const path = require('node:path');

const REACT_NATIVE_REPOSITORY_ROOT /*: string */ = path.join(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  '..',
);

const REACT_NATIVE_PACKAGE_ROOT_FOLDER /*: string */ = path.join(
  __dirname,
  '..',
  '..',
  '..',
);
const CODEGEN_REPO_PATH = `${REACT_NATIVE_REPOSITORY_ROOT}/packages/react-native-codegen`;

// The generated files of the core go into the platform packages.
const CORE_LIBRARIES_WITH_OUTPUT_FOLDER /*: {[string]: $FlowFixMe} */ = {
  FBReactNativeSpec: {
    ios: path.join(
      path.dirname(require.resolve('@rn-agnostic/ios/package.json')),
      'React',
      'FBReactNativeSpec',
    ) /*:: as string */,
    android: path.join(
      path.dirname(require.resolve('@rn-agnostic/android/package.json')),
      'ReactAndroid',
      'build',
      'generated',
      'source',
      'codegen',
    ) /*:: as string */,
  },
};

const packageJsonPath = path.join(
  REACT_NATIVE_PACKAGE_ROOT_FOLDER,
  'package.json',
);

// $FlowFixMe[signature-verification-failure]
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const REACT_NATIVE = packageJson.name;

const TEMPLATES_FOLDER_PATH /*: string */ = path.join(
  REACT_NATIVE_PACKAGE_ROOT_FOLDER,
  'scripts',
  'codegen',
  'templates',
);

module.exports = {
  CODEGEN_REPO_PATH,
  CORE_LIBRARIES_WITH_OUTPUT_FOLDER,
  REACT_NATIVE_PACKAGE_ROOT_FOLDER,
  REACT_NATIVE,
  TEMPLATES_FOLDER_PATH,
  packageJson,
};
