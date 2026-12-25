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

/**
 * Checks the host platform contract (docs/CONTRACT.md):
 * - every platform binds every host point;
 * - shared code reaches platform code only through the declaring headers;
 * - shared code does not select a platform with the preprocessor;
 * - every platform has the JavaScript modules that shared code imports;
 * - the JavaScript modules import only files that the core has.
 *
 * Usage: node scripts/host-platform/check-contract.js [<package.json> ...]
 * Each package.json is the manifest of a platform that is not in this repository.
 */

const {
  getModuleFolders,
} = require('../../packages/react-native/scripts/host-platform/metro');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const REACT_NATIVE = path.join(ROOT, 'packages/react-native');
const REACT_COMMON = path.join(REACT_NATIVE, 'ReactCommon');
const BINDINGS_DIRS = {
  ios: path.join(ROOT, 'packages/react-native-ios/hostplatform'),
  macos: path.join(ROOT, 'packages/react-native-macos/hostplatform'),
  android: path.join(ROOT, 'packages/react-native-android/hostplatform'),
  fantom: path.join(ROOT, 'private/react-native-fantom/hostplatform'),
};

// The headers that each platform supplied before the contract existed.
const PLATFORM_HEADERS = [
  'ReactCommon/RuntimeExecutorSyncUIThreadUtils.h',
  'react/renderer/components/scrollview/HostPlatformScrollViewProps.h',
  'react/renderer/components/text/HostPlatformParagraphProps.h',
  'react/renderer/components/text/ParagraphState.h',
  'react/renderer/components/view/HostPlatformTouch.h',
  'react/renderer/components/view/HostPlatformViewEventEmitter.h',
  'react/renderer/components/view/HostPlatformViewProps.h',
  'react/renderer/components/view/HostPlatformViewTraitsInitializer.h',
  'react/renderer/graphics/Float.h',
  'react/renderer/graphics/HostPlatformColor.h',
  'react/renderer/graphics/PlatformColorParser.h',
  'react/renderer/imagemanager/ImageRequestParams.h',
  'react/renderer/textlayoutmanager/TextLayoutManager.h',
  'react/utils/LowPriorityExecutor.h',
];

// The include folders of the platform packages.
const REACT_APPLE = path.join(ROOT, 'packages/react-native-ios/ReactApple');
const PLATFORM_INCLUDE_DIRS = [
  BINDINGS_DIRS.ios,
  BINDINGS_DIRS.macos,
  BINDINGS_DIRS.android,
  ...['hostplatform', 'Runtime', 'NativeModule', 'ImageManager'].map(folder =>
    path.join(REACT_APPLE, folder),
  ),
];
const PLATFORM_HEADER_NAMES = new Set([
  ...PLATFORM_HEADERS,
  ...PLATFORM_HEADERS.map(header => path.basename(header)),
  ...PLATFORM_INCLUDE_DIRS.flatMap(dir =>
    fs
      .readdirSync(dir, {recursive: true})
      .map(file => file.split(path.sep).join('/'))
      .filter(file => /\.h$/.test(file) && !/Host\w+Bindings\.h$/.test(file)),
  ),
]);

// Umbrella header of upstream. It includes the Android header only on Android.
const ALLOWED_BYPASSES = new Set([
  'react/nativemodule/core/React/NativeModuleCore.h: ReactCommon/JavaTurboModule.h',
]);

// The path in the form that `#include` uses, also on Windows.
function relativePath(from, to) {
  return path.relative(from, to).split(path.sep).join('/');
}

const NOT_SHARED = new Set([
  'platform',
  'portable',
  'tests',
  'iostests',
  'test_utils',
  '__tests__',
]);

function* sharedFiles(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!NOT_SHARED.has(entry.name)) {
        yield* sharedFiles(file);
      }
    } else if (/\.(h|hpp|cpp|m|mm)$/.test(entry.name)) {
      yield file;
    }
  }
}

function findPoints(reactCommon = REACT_COMMON) {
  const points = [];
  for (const file of sharedFiles(reactCommon)) {
    const match = fs
      .readFileSync(file, 'utf8')
      .match(/^#error "RN host point (\w+\.\w+): no \S+ /m);
    if (match) {
      const header = relativePath(reactCommon, file).replace(
        /^runtimeexecutor\//,
        '',
      );
      points.push({
        name: match[1],
        header,
        bindings: header.replace(/\.h$/, 'Bindings.h'),
      });
    }
  }
  return points;
}

function findBypasses(reactCommon = REACT_COMMON) {
  const bypasses = [];
  for (const file of sharedFiles(reactCommon)) {
    const ownBindings = path.basename(file, '.h') + 'Bindings.h';
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      const include = line.match(/^\s*#\s*(?:include|import)\s*[<"](.+?)[>"]/);
      if (!include) {
        return;
      }
      const header = include[1];
      if (
        ALLOWED_BYPASSES.has(`${relativePath(reactCommon, file)}: ${header}`)
      ) {
        return;
      }
      if (
        /(^|\/)(platform|portable)\//.test(header) ||
        PLATFORM_HEADER_NAMES.has(header) ||
        (/^Host\w+Bindings\.h$/.test(path.basename(header)) &&
          path.basename(header) !== ownBindings)
      ) {
        bypasses.push(
          `${relativePath(reactCommon, file)}:${index + 1}: ${header}`,
        );
      }
    });
  }
  return bypasses;
}

// `TARGET_OS_MAC` is true for every Apple platform, so it does not select one.
// The file in the list comes from upstream and does not use platform code.
const PLATFORM_CHECK = /\bTARGET_OS_(?!MAC\b)\w+/;
const ALLOWED_PLATFORM_CHECKS = new Set([
  'reactperflogger/reactperflogger/ReactPerfetto.cpp',
]);

function findPlatformChecks(reactCommon = REACT_COMMON) {
  const checks = [];
  for (const file of sharedFiles(reactCommon)) {
    const relative = relativePath(reactCommon, file);
    if (ALLOWED_PLATFORM_CHECKS.has(relative)) {
      continue;
    }
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      const check = line.match(PLATFORM_CHECK);
      if (check) {
        checks.push(`${relative}:${index + 1}: ${check[0]}`);
      }
    });
  }
  return checks;
}

// The JavaScript modules of each platform.
const JS_FOLDERS = {
  ios: getModuleFolders('@rn-agnostic/ios', [ROOT]),
  macos: getModuleFolders('react-native-macos', [ROOT]),
  android: getModuleFolders('@rn-agnostic/android', [ROOT]),
};

// These modules have a stub in the core. Without this list, a platform that
// loses its module gets the stub, and no build fails.
const OWN_MODULES = {
  ios: ['PlatformColorValueTypesIOS', 'Settings'],
  macos: ['PlatformColorValueTypesMacOS'],
  android: ['DrawerLayoutAndroid', 'ProgressBarAndroid', 'ToastAndroid'],
};

function findImports(files, prefix) {
  return files.flatMap(file =>
    [
      ...fs
        .readFileSync(file, 'utf8')
        .matchAll(new RegExp(`['"]@rn-agnostic/${prefix}/([^'"]+)['"]`, 'g')),
    ].map(match => ({file, name: match[1]})),
  );
}

function listFiles(folder) {
  return fs.existsSync(folder)
    ? fs
        .readdirSync(folder, {recursive: true})
        .filter(file => file.endsWith('.js'))
        .map(file => path.join(folder, file))
    : [];
}

function findMissingModules(
  reactNative = REACT_NATIVE,
  foldersByPlatform = JS_FOLDERS,
) {
  const files = [
    ...['Libraries', 'src'].flatMap(folder =>
      listFiles(path.join(reactNative, folder)),
    ),
    path.join(reactNative, 'index.js'),
  ].filter(file => fs.existsSync(file));
  const modules = new Set(
    findImports(files, 'hostplatform').map(({name}) => name),
  );
  const stubs = path.join(reactNative, 'hostplatform/unavailable');
  const has = (folders, name) =>
    folders.some(folder => fs.existsSync(path.join(folder, `${name}.js`)));

  return Object.entries(foldersByPlatform).flatMap(([platform, folders]) =>
    [...modules]
      .filter(name =>
        OWN_MODULES[platform].includes(name)
          ? !has(folders, name)
          : !has([...folders, stubs], name),
      )
      .map(name => `${platform} has no js/${name}.js`),
  );
}

function findMissingCoreFiles(foldersByPlatform = JS_FOLDERS) {
  return Object.entries(foldersByPlatform).flatMap(([platform, folders]) =>
    folders.flatMap(folder =>
      findImports(listFiles(folder), 'core')
        .filter(
          ({name}) => !fs.existsSync(path.join(REACT_NATIVE, `${name}.js`)),
        )
        .map(
          ({file, name}) =>
            `${platform}: ${path.relative(path.dirname(folder), file)} imports ${name}.js, and the core has no such file`,
        ),
    ),
  );
}

function readPlatform(manifest) {
  const {name, hostPlatform} = JSON.parse(fs.readFileSync(manifest, 'utf8'))
    .reactNative.platform;
  return [name, path.resolve(path.dirname(manifest), hostPlatform)];
}

function main(manifests) {
  const errors = [
    ...findBypasses().map(bypass => `Bypass: ${bypass}`),
    ...findPlatformChecks().map(check => `Platform check: ${check}`),
    ...findMissingModules(),
    ...findMissingCoreFiles(),
  ];
  const platforms = [
    ...Object.entries(BINDINGS_DIRS),
    ...manifests.map(readPlatform),
  ];
  for (const [platform, dir] of platforms) {
    for (const point of findPoints()) {
      if (!fs.existsSync(path.join(dir, point.bindings))) {
        errors.push(`${platform} does not bind ${point.name}`);
      }
    }
  }
  errors.forEach(error => console.error(error));
  process.exitCode = errors.length > 0 ? 1 : 0;
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = {
  BINDINGS_DIRS,
  REACT_COMMON,
  findBypasses,
  findMissingCoreFiles,
  findMissingModules,
  findPlatformChecks,
  findPoints,
};
