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

const {spawnSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');
const REACT_COMMON = path.join(ROOT, 'packages/react-native/ReactCommon');
const MANIFESTS = {
  android: path.join(ROOT, 'packages/react-native-android/package.json'),
  fantom: path.join(
    ROOT,
    'private/react-native-fantom/hostplatform/package.json',
  ),
};

let dir;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'host-platform-'));
});
afterEach(() => {
  fs.rmSync(dir, {recursive: true});
});

// Runs the CMake function for one library and returns its four outputs.
function select(library, manifest) {
  const script = path.join(dir, 'select.cmake');
  fs.writeFileSync(
    script,
    `cmake_minimum_required(VERSION 3.19)
include("${REACT_COMMON}/cmake-utils/react-native-host-platform.cmake")
react_native_host_platform("${library}"
  SOURCES sources INCLUDE_DIRS include_dirs
  PRIVATE_INCLUDE_DIRS private_dirs LINKS links)
foreach(name sources include_dirs private_dirs links)
  message(STATUS "\${name}=\${\${name}}")
endforeach()
`,
  );
  const args = [`-DREACT_COMMON_DIR=${REACT_COMMON}`];
  if (manifest != null) {
    args.push(`-DRN_HOST_PLATFORM_MANIFEST=${manifest}`);
  }
  const result = spawnSync('cmake', [...args, '-P', script], {
    encoding: 'utf8',
  });
  const output = {status: result.status, stderr: result.stderr};
  for (const [, key, value] of result.stdout.matchAll(/^-- (\w+)=(.*)$/gm)) {
    output[key] = value === '' ? [] : value.split(';');
  }
  return output;
}

const GRAPHICS = 'react/renderer/graphics';

test('android graphics uses the Android sources and links fbjni', () => {
  const result = select(GRAPHICS, MANIFESTS.android);
  expect(result.sources).toEqual([
    `${REACT_COMMON}/${GRAPHICS}/platform/android/${GRAPHICS}/*.cpp`,
  ]);
  expect(result.include_dirs).toEqual([
    `${REACT_COMMON}/${GRAPHICS}/platform/android`,
    path.join(ROOT, 'packages/react-native-android/hostplatform'),
  ]);
  expect(result.links).toEqual(['fbjni']);
});

test('fantom graphics uses the portable sources and links nothing', () => {
  const result = select(GRAPHICS, MANIFESTS.fantom);
  expect(result.sources).toEqual([
    `${REACT_COMMON}/${GRAPHICS}/platform/cxx/${GRAPHICS}/*.cpp`,
  ]);
  expect(result.include_dirs[0]).toBe(
    `${REACT_COMMON}/${GRAPHICS}/platform/cxx`,
  );
  expect(result.links).toEqual([]);
});

test('a library without an entry gets only the bindings folder', () => {
  const result = select('react/debug', MANIFESTS.android);
  expect(result.status).toBe(0);
  expect(result.sources).toEqual([]);
  expect(result.private_dirs).toEqual([]);
  expect(result.links).toEqual([]);
  expect(result.include_dirs).toEqual([
    path.join(ROOT, 'packages/react-native-android/hostplatform'),
  ]);
});

test('no manifest is an error', () => {
  const result = select(GRAPHICS, null);
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain('RN host platform is not set');
});

test('a missing manifest is an error that names the path', () => {
  const result = select(GRAPHICS, path.join(dir, 'foo/package.json'));
  expect(result.status).not.toBe(0);
  expect(result.stderr.replace(/\s+/g, '')).toContain('foo/package.json');
});

test('a package without a platform manifest is an error', () => {
  const manifest = path.join(dir, 'package.json');
  fs.writeFileSync(manifest, '{"name": "not-a-platform"}');
  const result = select(GRAPHICS, manifest);
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain('reactNative.platform');
});

test('every path in every manifest exists', () => {
  const missing = [];
  const all = {
    ...MANIFESTS,
    ios: path.join(ROOT, 'packages/react-native-ios/package.json'),
  };
  for (const [name, manifest] of Object.entries(all)) {
    const {platform} = JSON.parse(fs.readFileSync(manifest, 'utf8')).reactNative;
    expect(platform.name).toBe(name);
    for (const [library, entry] of Object.entries(platform.libraries)) {
      const dirs = [
        ...(entry.includeDirs ?? []),
        ...(entry.privateIncludeDirs ?? []),
        ...(entry.sources ?? []).map(glob => glob.split('/*')[0]),
      ];
      for (const relative of dirs) {
        if (!fs.existsSync(path.join(REACT_COMMON, library, relative))) {
          missing.push(`${name}: ${library}/${relative}`);
        }
      }
    }
  }
  expect(missing).toEqual([]);
});
