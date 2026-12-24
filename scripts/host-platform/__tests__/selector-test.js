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

// CMake reads a backslash as an escape character, so Windows paths need "/".
function cmakePath(file) {
  return file.split(path.sep).join('/');
}

// Runs the CMake function for one library and returns its four outputs.
function select(library, manifest) {
  const script = path.join(dir, 'select.cmake');
  fs.writeFileSync(
    script,
    `cmake_minimum_required(VERSION 3.19)
include("${cmakePath(REACT_COMMON)}/cmake-utils/react-native-host-platform.cmake")
react_native_host_platform("${library}"
  SOURCES sources INCLUDE_DIRS include_dirs
  PRIVATE_INCLUDE_DIRS private_dirs LINKS links)
foreach(name sources include_dirs private_dirs links)
  message(STATUS "\${name}=\${\${name}}")
endforeach()
`,
  );
  const args = [`-DREACT_COMMON_DIR=${cmakePath(REACT_COMMON)}`];
  if (manifest != null) {
    args.push(`-DRN_HOST_PLATFORM_MANIFEST=${cmakePath(manifest)}`);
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

// A path that starts with "./" is in the platform package.
test('android graphics uses the sources in the Android package and links fbjni', () => {
  const hostplatform = path.join(
    ROOT,
    'packages/react-native-android/hostplatform',
  );
  const result = select(GRAPHICS, MANIFESTS.android);
  expect(result.sources).toEqual([`${hostplatform}/${GRAPHICS}/*.cpp`]);
  expect(result.include_dirs).toEqual([hostplatform]);
  expect(result.links).toEqual(['fbjni']);
});

// The samples are test modules of RNTester. The other folders contain tests.
test('ReactCommon contains no host platform code', () => {
  const allowed = /(^|\/)(samples\/platform|iostests|test_utils\/ios)(\/|$)/;
  const files = fs
    .readdirSync(REACT_COMMON, {recursive: true})
    .map(file => file.split(path.sep).join('/'))
    .filter(file => !allowed.test(file))
    .filter(
      file =>
        /\.mm?$/.test(file) ||
        /^(platform|android.*|ios.*|macos.*)$/.test(path.basename(file)),
    );
  expect(files).toEqual([]);
});

test('fantom graphics uses the portable sources and links nothing', () => {
  const result = select(GRAPHICS, MANIFESTS.fantom);
  expect(result.sources).toEqual([
    `${REACT_COMMON}/${GRAPHICS}/portable/${GRAPHICS}/*.cpp`,
  ]);
  expect(result.include_dirs[0]).toBe(`${REACT_COMMON}/${GRAPHICS}/portable`);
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

function customManifest(libraries, {hostPlatform = '.'} = {}) {
  const manifest = path.join(dir, 'package.json');
  fs.writeFileSync(
    manifest,
    JSON.stringify({
      reactNative: {platform: {name: 'custom', hostPlatform, libraries}},
    }),
  );
  return manifest;
}

// CMake breaks long messages into lines.
function flat(text) {
  return text.replace(/\s+/g, '');
}

test('an unknown library in the manifest is an error that names it', () => {
  const result = select(
    GRAPHICS,
    customManifest({'react/renderer/grafics': {}}),
  );
  expect(result.status).not.toBe(0);
  expect(flat(result.stderr)).toContain('react/renderer/grafics');
});

test('an include folder that does not exist is an error that names it', () => {
  const result = select(
    GRAPHICS,
    customManifest({[GRAPHICS]: {includeDirs: ['platform/custom']}}),
  );
  expect(result.status).not.toBe(0);
  expect(flat(result.stderr)).toContain('platform/custom');
});

test('sources that match no file are an error that names the glob', () => {
  const result = select(
    GRAPHICS,
    customManifest({[GRAPHICS]: {sources: ['portable/*.swift']}}),
  );
  expect(result.status).not.toBe(0);
  expect(flat(result.stderr)).toContain('portable/*.swift');
});

test('a bindings folder that does not exist is an error that names it', () => {
  const result = select(
    GRAPHICS,
    customManifest({}, {hostPlatform: './missing-bindings'}),
  );
  expect(result.status).not.toBe(0);
  expect(flat(result.stderr)).toContain('missing-bindings');
});

// Without this, a platform can list sources that CocoaPods never compiles.
test('a podspec reads the sources of every library in the iOS manifest', () => {
  const ios = path.join(ROOT, 'packages/react-native-ios/package.json');
  const {libraries} = JSON.parse(fs.readFileSync(ios, 'utf8')).reactNative
    .platform;
  const podspecs = fs
    .readdirSync(REACT_COMMON, {recursive: true})
    .filter(file => file.endsWith('.podspec'))
    .map(file => fs.readFileSync(path.join(REACT_COMMON, file), 'utf8'))
    .join('\n');
  const unused = Object.keys(libraries).filter(
    library =>
      libraries[library].sources != null &&
      !podspecs.includes(`ources("${library}")`),
  );
  expect(unused).toEqual([]);
});

test.each(Object.keys(MANIFESTS))(
  'CMake accepts every library of the %s manifest',
  platform => {
    const {libraries} = JSON.parse(fs.readFileSync(MANIFESTS[platform], 'utf8'))
      .reactNative.platform;
    const errors = Object.keys(libraries)
      .map(library => select(library, MANIFESTS[platform]))
      .filter(result => result.status !== 0)
      .map(result => result.stderr);
    expect(errors).toEqual([]);
  },
);

test('every path in every manifest exists', () => {
  const missing = [];
  const all = {
    ...MANIFESTS,
    ios: path.join(ROOT, 'packages/react-native-ios/package.json'),
    macos: path.join(ROOT, 'packages/react-native-macos/package.json'),
  };
  for (const [name, manifest] of Object.entries(all)) {
    const {platform} = JSON.parse(
      fs.readFileSync(manifest, 'utf8'),
    ).reactNative;
    expect(platform.name).toBe(name);
    for (const [library, entry] of Object.entries(platform.libraries)) {
      const dirs = [
        ...(entry.includeDirs ?? []),
        ...(entry.privateIncludeDirs ?? []),
        ...(entry.sources ?? []).map(glob => glob.split('/*')[0]),
      ];
      for (const relative of dirs) {
        const base = relative.startsWith('./')
          ? path.dirname(manifest)
          : path.join(REACT_COMMON, library);
        if (!fs.existsSync(path.join(base, relative))) {
          missing.push(`${name}: ${library}/${relative}`);
        }
      }
    }
  }
  expect(missing).toEqual([]);
});

// The Podfile script installs the pod of the selected host platform. Autolinking
// must not add the pod of another one: CocoaPods then stops on two sources.
test('no host platform package with a podspec is autolinked on Apple platforms', () => {
  const packages = fs
    .readdirSync(path.join(ROOT, 'packages'))
    .map(name => path.join(ROOT, 'packages', name))
    .filter(folder =>
      fs.existsSync(path.join(folder, 'React-hostplatform.podspec')),
    );
  expect(packages.length).toBeGreaterThan(1);

  // Expo apps do not install the community CLI, so the configs must load
  // without it. They search for it from the working directory.
  for (const folder of packages) {
    const config = path.join(folder, 'react-native.config.js');
    const {stdout, stderr} = spawnSync(
      process.execPath,
      ['-p', 'JSON.stringify(require(process.argv[1]).dependency)', config],
      {cwd: dir, encoding: 'utf8'},
    );
    expect(stderr).toBe('');
    expect(JSON.parse(stdout)).toEqual({
      platforms: {android: null, ios: null, macos: null},
    });
  }
});
