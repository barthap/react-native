/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @format
 * @noflow
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_PLATFORMS = {
  android: '@rn-agnostic/android',
  ios: '@rn-agnostic/ios',
};

// The module of the platform of the bundle.
const MODULE_PREFIX = '@rn-agnostic/hostplatform/';
// A file of the core. Only platform packages use it.
const CORE_PREFIX = '@rn-agnostic/core/';

function resolvePackage(name, paths) {
  return path.dirname(require.resolve(`${name}/package.json`, {paths}));
}

function readPlatform(packageRoot) {
  return JSON.parse(
    fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
  ).reactNative.platform;
}

/**
 * The folders with the JavaScript modules of a platform: its own folder, and
 * then the folders of the platforms that it extends. `paths` are the folders
 * where the search for the package starts.
 */
function getModuleFolders(packageName, paths) {
  const packageRoot = resolvePackage(packageName, paths);
  const platform = readPlatform(packageRoot);
  return [
    ...(platform.js != null ? [path.join(packageRoot, platform.js)] : []),
    ...(platform.extends != null
      ? getModuleFolders(platform.extends, [packageRoot, ...paths])
      : []),
  ];
}

/**
 * Makes Metro resolve `@rn-agnostic/hostplatform/<Module>` to the module of the
 * platform of the bundle, and `@rn-agnostic/core/<path>` to a file of
 * `react-native`. `platforms` has the package name of each platform
 * that is not iOS or Android, for example `{macos: 'react-native-macos'}`.
 */
function withHostPlatforms(config, options = {}) {
  const projectRoot = config.projectRoot ?? process.cwd();
  const platforms = {...DEFAULT_PLATFORMS, ...options.platforms};
  const appResolveRequest = config.resolver?.resolveRequest;
  const foldersByPlatform = new Map();

  function getReactNative() {
    return resolvePackage('react-native', [projectRoot]);
  }

  // The iOS and Android packages are dependencies of `react-native`. With pnpm,
  // the app folder does not have them.
  function getPaths() {
    return [projectRoot, getReactNative()];
  }

  function getPackageName(platform) {
    if (platforms[platform] == null) {
      throw new Error(
        `No host platform package for "${platform}". Add it to the platforms of withHostPlatforms in metro.config.js.`,
      );
    }
    return platforms[platform];
  }

  // React Native Windows has its own copy of the shared JavaScript.
  function getCore(platform) {
    const packageRoot = resolvePackage(getPackageName(platform), getPaths());
    const {core} = readPlatform(packageRoot);
    return core != null ? path.join(packageRoot, core) : getReactNative();
  }

  function getFolders(platform) {
    if (!foldersByPlatform.has(platform)) {
      foldersByPlatform.set(platform, [
        ...getModuleFolders(getPackageName(platform), getPaths()),
        path.join(getReactNative(), 'hostplatform', 'unavailable'),
      ]);
    }
    return foldersByPlatform.get(platform);
  }

  function resolveRequest(context, moduleName, platform) {
    if (moduleName.startsWith(CORE_PREFIX)) {
      const name = moduleName.slice(CORE_PREFIX.length);
      const core = getCore(platform);
      const filePath = [`${name}.${platform}.js`, `${name}.js`]
        .map(file => path.join(core, file))
        .find(file => fs.existsSync(file));
      if (filePath == null) {
        throw new Error(`The core has no file ${name}.js.`);
      }
      return {type: 'sourceFile', filePath};
    }

    if (moduleName.startsWith(MODULE_PREFIX)) {
      const name = moduleName.slice(MODULE_PREFIX.length);
      const filePath = getFolders(platform)
        .map(folder => path.join(folder, `${name}.js`))
        .find(file => fs.existsSync(file));
      if (filePath == null) {
        throw new Error(
          `The platform "${platform}" has no JavaScript module "${name}". Add js/${name}.js to ${platforms[platform]}.`,
        );
      }
      return {type: 'sourceFile', filePath};
    }

    return (appResolveRequest ?? context.resolveRequest)(
      context,
      moduleName,
      platform,
    );
  }

  return {...config, resolver: {...config.resolver, resolveRequest}};
}

module.exports = {getModuleFolders, withHostPlatforms};
