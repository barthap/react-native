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
 * - shared code does not select a platform with the preprocessor.
 *
 * Usage: node scripts/host-platform/check-contract.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const REACT_COMMON = path.join(ROOT, 'packages/react-native/ReactCommon');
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
const PLATFORM_HEADER_NAMES = new Set([
  ...PLATFORM_HEADERS,
  ...PLATFORM_HEADERS.map(header => path.basename(header)),
]);

const NOT_SHARED = new Set(['platform', 'tests', 'iostests', '__tests__']);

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
      const header = path
        .relative(reactCommon, file)
        .replace(/^runtimeexecutor\//, '');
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
        /(^|\/)platform\//.test(header) ||
        PLATFORM_HEADER_NAMES.has(header) ||
        (/^Host\w+Bindings\.h$/.test(path.basename(header)) &&
          path.basename(header) !== ownBindings)
      ) {
        bypasses.push(
          `${path.relative(reactCommon, file)}:${index + 1}: ${header}`,
        );
      }
    });
  }
  return bypasses;
}

// `TARGET_OS_MAC` is true for every Apple platform, so it does not select one.
// The files in the list come from upstream and do not use platform code.
const PLATFORM_CHECK = /\bTARGET_OS_(?!MAC\b)\w+/;
const ALLOWED_PLATFORM_CHECKS = new Set([
  'reactperflogger/reactperflogger/ReactPerfetto.cpp',
  'reactperflogger/reactperflogger/ReactPerfettoTraceRecorder.cpp',
]);

function findPlatformChecks(reactCommon = REACT_COMMON) {
  const checks = [];
  for (const file of sharedFiles(reactCommon)) {
    const relative = path.relative(reactCommon, file);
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

function main() {
  const errors = [
    ...findBypasses().map(bypass => `Bypass: ${bypass}`),
    ...findPlatformChecks().map(check => `Platform check: ${check}`),
  ];
  for (const [platform, dir] of Object.entries(BINDINGS_DIRS)) {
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
  main();
}

module.exports = {
  BINDINGS_DIRS,
  REACT_COMMON,
  findBypasses,
  findPlatformChecks,
  findPoints,
};
