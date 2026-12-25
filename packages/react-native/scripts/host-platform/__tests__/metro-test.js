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

const {withHostPlatforms} = require('../metro');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let root;

function write(file, content = '') {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, content);
  return target;
}

function writePlatform(name, platform, modules) {
  write(
    `node_modules/${name}/package.json`,
    JSON.stringify({name, reactNative: {platform}}),
  );
  for (const module of modules) {
    write(`node_modules/${name}/js/${module}.js`);
  }
}

function resolve(request, platform, {config = {}, options = {}} = {}) {
  const {resolver} = withHostPlatforms(
    {projectRoot: root, ...config},
    {platforms: {macos: 'react-native-macos'}, ...options},
  );
  const context = {
    resolveRequest: (_, moduleName) => ({
      type: 'sourceFile',
      filePath: `default:${moduleName}`,
    }),
  };
  const {filePath} = resolver.resolveRequest(context, request, platform);
  return path.isAbsolute(filePath)
    ? path.relative(root, filePath).replaceAll(path.sep, '/')
    : filePath;
}

beforeEach(() => {
  root = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'host-platform-metro-')),
  );
  writePlatform('@rn-agnostic/ios', {name: 'ios', js: './js'}, [
    'Platform',
    'BackHandler',
  ]);
  writePlatform('@rn-agnostic/android', {name: 'android', js: './js'}, [
    'Platform',
  ]);
  writePlatform(
    'react-native-macos',
    {name: 'macos', js: './js', extends: '@rn-agnostic/ios'},
    ['Platform'],
  );
  write('node_modules/react-native/package.json', '{"name": "react-native"}');
  write('node_modules/react-native/hostplatform/unavailable/ToastAndroid.js');
});

afterEach(() => {
  fs.rmSync(root, {recursive: true, force: true});
});

describe('withHostPlatforms', () => {
  it('finds the module of the platform of the bundle', () => {
    expect(resolve('@rn-agnostic/hostplatform/Platform', 'ios')).toBe(
      'node_modules/@rn-agnostic/ios/js/Platform.js',
    );
    expect(resolve('@rn-agnostic/hostplatform/Platform', 'android')).toBe(
      'node_modules/@rn-agnostic/android/js/Platform.js',
    );
  });

  it('uses the module of the extended platform only if the platform has none', () => {
    expect(resolve('@rn-agnostic/hostplatform/Platform', 'macos')).toBe(
      'node_modules/react-native-macos/js/Platform.js',
    );
    expect(resolve('@rn-agnostic/hostplatform/BackHandler', 'macos')).toBe(
      'node_modules/@rn-agnostic/ios/js/BackHandler.js',
    );
  });

  // pnpm does this: the platform package is a dependency of react-native, and
  // the app folder does not have it.
  it('finds a platform package that only react-native can see', () => {
    fs.mkdirSync(path.join(root, 'node_modules/react-native/node_modules'));
    fs.renameSync(
      path.join(root, 'node_modules/@rn-agnostic'),
      path.join(root, 'node_modules/react-native/node_modules/@rn-agnostic'),
    );
    const folder = 'node_modules/react-native/node_modules/@rn-agnostic';

    expect(resolve('@rn-agnostic/hostplatform/Platform', 'ios')).toBe(
      `${folder}/ios/js/Platform.js`,
    );
    // `extends` of a platform package has the same problem.
    expect(resolve('@rn-agnostic/hostplatform/BackHandler', 'macos')).toBe(
      `${folder}/ios/js/BackHandler.js`,
    );
  });

  it('uses the stub of the core for an optional module', () => {
    expect(resolve('@rn-agnostic/hostplatform/ToastAndroid', 'ios')).toBe(
      'node_modules/react-native/hostplatform/unavailable/ToastAndroid.js',
    );
  });

  it('fails when a platform does not have a required module', () => {
    expect(() =>
      resolve('@rn-agnostic/hostplatform/BackHandler', 'android'),
    ).toThrow(
      'The platform "android" has no JavaScript module "BackHandler". Add js/BackHandler.js to @rn-agnostic/android.',
    );
  });

  it('fails when the platform has no package', () => {
    expect(() =>
      resolve('@rn-agnostic/hostplatform/Platform', 'windows'),
    ).toThrow(
      'No host platform package for "windows". Add it to the platforms of withHostPlatforms in metro.config.js.',
    );
  });

  it('finds the files of the core for a platform package', () => {
    write('node_modules/react-native/Libraries/Image/ImageTypes.flow.js');
    expect(
      resolve('@rn-agnostic/core/Libraries/Image/ImageTypes.flow', 'ios'),
    ).toBe('node_modules/react-native/Libraries/Image/ImageTypes.flow.js');
    expect(() => resolve('@rn-agnostic/core/Libraries/Missing', 'ios')).toThrow(
      'The core has no file Libraries/Missing.js.',
    );
  });

  it('uses the copy of the core that a platform package has', () => {
    writePlatform('react-native-windows', {name: 'windows', core: '.'}, []);
    write('node_modules/react-native-windows/Libraries/View.js');
    write('node_modules/react-native/Libraries/View.js');
    const options = {
      platforms: {macos: 'react-native-macos', windows: 'react-native-windows'},
    };
    const request = '@rn-agnostic/core/Libraries/View';

    expect(resolve(request, 'windows', {options})).toBe(
      'node_modules/react-native-windows/Libraries/View.js',
    );
    expect(resolve(request, 'macos', {options})).toBe(
      'node_modules/react-native/Libraries/View.js',
    );
  });

  it('prefers the file of the platform in the copy of the core', () => {
    writePlatform('react-native-windows', {name: 'windows', core: '.'}, []);
    write('node_modules/react-native-windows/Libraries/View.js');
    write('node_modules/react-native-windows/Libraries/View.windows.js');

    expect(
      resolve('@rn-agnostic/core/Libraries/View', 'windows', {
        options: {platforms: {windows: 'react-native-windows'}},
      }),
    ).toBe('node_modules/react-native-windows/Libraries/View.windows.js');
  });

  it('does not change other modules', () => {
    expect(resolve('react-native', 'ios')).toBe('default:react-native');
    expect(resolve('./hostplatform/Platform', 'ios')).toBe(
      'default:./hostplatform/Platform',
    );
  });

  it('calls the resolver of the app for other modules', () => {
    const resolveRequest = jest.fn((_, moduleName) => ({
      type: 'sourceFile',
      filePath: `app:${moduleName}`,
    }));
    const config = {resolver: {resolveRequest, sourceExts: ['js']}};
    expect(resolve('react-native', 'ios', {config})).toBe('app:react-native');
    expect(
      withHostPlatforms({projectRoot: root, ...config}).resolver.sourceExts,
    ).toEqual(['js']);
  });
});
