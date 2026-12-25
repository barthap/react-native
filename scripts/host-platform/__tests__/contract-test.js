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

const {
  BINDINGS_DIRS,
  REACT_COMMON,
  findBypasses,
  findMissingCoreFiles,
  findMissingModules,
  findPlatformChecks,
  findPoints,
} = require('../check-contract');
const {spawnSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');
const REACT_APPLE = path.join(ROOT, 'packages/react-native-ios/ReactApple');
const APPLE_HEADERS = path.join(REACT_APPLE, 'hostplatform');
const APPLE_IMAGE_MANAGER = path.join(REACT_APPLE, 'ImageManager');

// The libraries that have a `React/` folder with an umbrella header.
const UMBRELLA_LIBRARIES = findUmbrellaLibraries(REACT_COMMON);

function findUmbrellaLibraries(folder) {
  return fs
    .readdirSync(folder, {withFileTypes: true})
    .filter(entry => entry.isDirectory())
    .flatMap(entry =>
      entry.name === 'React'
        ? [path.relative(REACT_COMMON, folder)]
        : findUmbrellaLibraries(path.join(folder, entry.name)),
    );
}

let dir;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'host-contract-'));
});
afterEach(() => {
  fs.rmSync(dir, {recursive: true});
});

function write(file, content) {
  const target = path.join(dir, file);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, content);
}

function clang(input, includeDirs) {
  const {status, stderr} = spawnSync(
    'clang++',
    [
      '-std=c++20',
      '-fsyntax-only',
      '-DFOLLY_NO_CONFIG=1',
      '-DFOLLY_MOBILE=0',
      '-DFOLLY_USE_LIBCPP=1',
      '-DFOLLY_HAVE_PTHREAD=1',
      '-DFOLLY_CFG_NO_COROUTINES=1',
      ...includeDirs.map(folder => `-I${folder}`),
      '-x',
      'c++',
      '-',
    ],
    {encoding: 'utf8', input},
  );
  return {status, stderr};
}

// Compiles only the declaring header, with the bindings from `dir`.
function compile(point) {
  return clang(`#include <${point.header}>\n`, [
    dir,
    REACT_COMMON,
    path.join(REACT_COMMON, 'runtimeexecutor'),
  ]);
}

// The include folders of a platform, with the bindings from `dir` first.
// Libraries in `without` do not get their platform folders. The third-party
// headers come from Fantom.
function includeDirs(manifest, {without = []} = {}) {
  const thirdParty = path.join(
    ROOT,
    'packages/react-native-android/ReactAndroid/build/third-party-ndk',
  );
  const folders = [
    path.join(ROOT, 'private/react-native-fantom/build/third-party/folly'),
    path.join(thirdParty, 'glog/exported'),
    path.join(thirdParty, 'double-conversion'),
    path.join(thirdParty, 'boost/boost_1_83_0'),
    path.join(thirdParty, 'fmt/include'),
    path.join(thirdParty, 'fast_float/include'),
  ];
  const missing = folders.filter(folder => !fs.existsSync(folder));
  if (missing.length > 0) {
    throw new Error(
      `Run "yarn fantom" once to get the third-party headers: ${missing.join(', ')}`,
    );
  }
  const {hostPlatform, libraries, base} = JSON.parse(
    fs.readFileSync(manifest, 'utf8'),
  ).reactNative.platform;
  return [
    dir,
    path.resolve(path.dirname(manifest), hostPlatform),
    ...(base == null ? [] : [APPLE_HEADERS, APPLE_IMAGE_MANAGER]),
    REACT_COMMON,
    ...['callinvoker', 'jsi', 'runtimeexecutor', 'yoga'].map(library =>
      path.join(REACT_COMMON, library),
    ),
    ...UMBRELLA_LIBRARIES.map(library => path.join(REACT_COMMON, library)),
    ...Object.entries(libraries)
      .filter(([library]) => !without.includes(library))
      .flatMap(([library, entry]) =>
        (entry.includeDirs ?? []).map(folder =>
          path.join(REACT_COMMON, library, folder),
        ),
      ),
    ...folders,
  ];
}

function fantomIncludeDirs(options) {
  return includeDirs(path.join(BINDINGS_DIRS.fantom, 'package.json'), options);
}

function macosIncludeDirs() {
  return includeDirs(path.join(BINDINGS_DIRS.macos, '../package.json'));
}

const points = findPoints();

test('there are 15 points and the contract document lists the same ones', () => {
  expect(points).toHaveLength(15);
  const document = fs.readFileSync(path.join(ROOT, 'docs/CONTRACT.md'), 'utf8');
  const listed = [...document.matchAll(/^\| `(\w+\.\w+)` \|/gm)].map(m => m[1]);
  expect(listed.sort()).toEqual(points.map(point => point.name).sort());
});

test.each(Object.keys(BINDINGS_DIRS))('%s binds every point', platform => {
  const missing = points.filter(
    point => !fs.existsSync(path.join(BINDINGS_DIRS[platform], point.bindings)),
  );
  expect(missing.map(point => point.name)).toEqual([]);
});

test.each(points.map(point => [point.name, point]))(
  '%s: a missing binding is an error that names the point',
  (name, point) => {
    const {status, stderr} = compile(point);
    expect(status).not.toBe(0);
    expect(stderr).toContain(`RN host point ${name}: no `);
  },
);

test.each(points.map(point => [point.name, point]))(
  '%s: a binding file without the symbols is an error that names the point',
  (name, point) => {
    const bindings = fs.readFileSync(
      path.join(BINDINGS_DIRS.fantom, point.bindings),
      'utf8',
    );
    write(point.bindings, bindings.replace(/^namespace [^]*$/m, ''));
    const {status, stderr} = clang(
      `#include <${point.header}>\n`,
      fantomIncludeDirs(),
    );
    expect(status).not.toBe(0);
    expect(stderr.split('\n').find(line => / error: /.test(line))).toContain(
      `RN host point ${name}: `,
    );
  },
);

test.each(points.map(point => [point.name, point]))(
  '%s: the Fantom binding compiles',
  (name, point) => {
    expect(clang(`#include <${point.header}>\n`, fantomIncludeDirs())).toEqual({
      status: 0,
      stderr: '',
    });
  },
);

test.each(points.map(point => [point.name, point]))(
  '%s: the macOS binding compiles',
  (name, point) => {
    expect(clang(`#include <${point.header}>\n`, macosIncludeDirs())).toEqual({
      status: 0,
      stderr: '',
    });
  },
);

// An out-of-tree platform reads only docs/CONTRACT.md. It does not know the old
// header and type names.
test('a platform that supplies only the contract compiles with shared code', () => {
  const guard = '#pragma once\n';
  const open = library =>
    `namespace facebook::react::hostplatform::${library} {\n`;
  write(
    'react/renderer/graphics/HostFloatBindings.h',
    `${guard}${open('graphics')}using Float = double; }`,
  );
  write(
    'react/renderer/graphics/HostColorBindings.h',
    `${guard}#include <cstdint>
#include <functional>
#include <react/renderer/graphics/ColorComponents.h>
${open('graphics')}
struct Color {
  uint32_t argb{0};
  bool operator==(const Color &) const = default;
  explicit operator int32_t() const { return int32_t(argb); }
};
inline constexpr Color UndefinedColor{};
inline Color hostPlatformColorFromRGBA(uint8_t r, uint8_t g, uint8_t b, uint8_t a) { return {uint32_t(a << 24 | r << 16 | g << 8 | b)}; }
inline Color hostPlatformColorFromComponents(ColorComponents) { return {}; }
inline ColorComponents colorComponentsFromHostPlatformColor(Color) { return {}; }
inline float alphaFromHostPlatformColor(Color) { return 0; }
inline float redFromHostPlatformColor(Color) { return 0; }
inline float greenFromHostPlatformColor(Color) { return 0; }
inline float blueFromHostPlatformColor(Color) { return 0; }
inline bool hostPlatformColorIsColorMeaningful(Color) noexcept { return true; }
}
template <> struct std::hash<facebook::react::hostplatform::graphics::Color> {
  size_t operator()(const facebook::react::hostplatform::graphics::Color &color) const { return color.argb; }
};
`,
  );
  write(
    'react/renderer/graphics/HostPlatformColorParserBindings.h',
    `${guard}#include <react/renderer/core/RawValue.h>
#include <react/renderer/graphics/Color.h>
#include <react/utils/ContextContainer.h>
${open('graphics')}
SharedColor parsePlatformColor(const ContextContainer &, int32_t surfaceId, const RawValue &);
}
`,
  );
  for (const [name, body] of [
    ['ViewProps', 'using BaseViewProps::BaseViewProps;'],
    ['ViewEventEmitter', 'using BaseViewEventEmitter::BaseViewEventEmitter;'],
    ['Touch', ''],
  ]) {
    const extra =
      name === 'Touch'
        ? 'inline void setTouchPayload(jsi::Runtime &, jsi::Object &, const Touch &) {}'
        : '';
    write(
      `react/renderer/components/view/Host${name}Bindings.h`,
      `${guard}#include <react/renderer/components/view/Base${name}.h>
${open('view')}struct ${name} : Base${name} { ${body} };
${extra} }
`,
    );
  }
  write(
    'react/renderer/components/view/HostViewTraitsBindings.h',
    `${guard}#include <react/renderer/components/view/ViewProps.h>
${open('view')}
inline bool formsStackingContext(const ViewProps &) { return false; }
inline bool formsView(const ViewProps &) { return false; }
inline bool isKeyboardFocusable(const ViewProps &) { return false; }
}
`,
  );
  const sharedFiles = [
    'react/renderer/graphics/Color.cpp',
    'react/renderer/components/view/ViewShadowNode.cpp',
    'react/renderer/components/view/BoxShadowPropsConversions.cpp',
    'react/renderer/components/view/FilterPropsConversions.cpp',
  ];
  expect(
    clang(
      [
        '#include <react/renderer/graphics/Transform.h>',
        '#include <react/renderer/components/view/ViewComponentDescriptor.h>',
        '#include <react/renderer/components/view/conversions.h>',
        ...sharedFiles.map(file => `#include "${file}"`),
        '',
      ].join('\n'),
      fantomIncludeDirs({
        without: ['react/renderer/graphics', 'react/renderer/components/view'],
      }),
    ),
  ).toEqual({status: 0, stderr: ''});
});

test.each(points.map(point => [point.name, point]))(
  '%s: bindings of the wrong type are an error that names the point',
  (name, point) => {
    const bindings = fs.readFileSync(
      path.join(BINDINGS_DIRS.fantom, point.bindings),
      'utf8',
    );
    const types = [...bindings.matchAll(/^using (\w+) = /gm)];
    const functions = [
      ...bindings.matchAll(/^using [\w:]+::(\w+);/gm),
      ...bindings.matchAll(/^inline \w+ (\w+)\(/gm),
    ];
    expect(types.length + functions.length).toBeGreaterThan(0);
    write(
      point.bindings,
      bindings.replace(
        /^(namespace .* \{\n)[^]*$/m,
        [
          '$1struct Wrong { explicit Wrong(int); };',
          ...types.map(match => `using ${match[1]} = Wrong;`),
          ...functions.map(match => `void ${match[1]}(Wrong);`),
          '}\n',
        ].join('\n'),
      ),
    );
    const {status, stderr} = clang(
      `#include <${point.header}>\n`,
      fantomIncludeDirs(),
    );
    expect(status).not.toBe(0);
    expect(stderr.split('\n').find(line => / error: /.test(line))).toContain(
      `RN host point ${name}: `,
    );
  },
);

test('a correct binding compiles', () => {
  const point = points.find(({name}) => name === 'graphics.Float');
  write(
    point.bindings,
    '#pragma once\nnamespace facebook::react::hostplatform::graphics { using Float = float; }\n',
  );
  expect(compile(point)).toEqual({status: 0, stderr: ''});
});

test('the checker also checks a platform that is not in this repository', () => {
  const checker = path.join(ROOT, 'scripts/host-platform/check-contract.js');
  const manifest = {
    reactNative: {platform: {name: 'example', hostPlatform: './bindings'}},
  };
  write('package.json', JSON.stringify(manifest));
  for (const point of points.slice(1)) {
    write(`bindings/${point.bindings}`, '');
  }
  const run = () =>
    spawnSync('node', [checker, path.join(dir, 'package.json')], {
      encoding: 'utf8',
    });
  expect(run()).toMatchObject({
    status: 1,
    stderr: `example does not bind ${points[0].name}\n`,
  });
  write(`bindings/${points[0].bindings}`, '');
  expect(run()).toMatchObject({status: 0, stderr: ''});
});

test('shared code does not bypass the contract', () => {
  expect(findBypasses()).toEqual([]);
});

test('shared code cannot include a header that only a platform package has', () => {
  write(
    'react/a/Shared.h',
    `#include <react/renderer/components/androidswitch/AndroidSwitchShadowNode.h>
#include <ReactCommon/JavaTurboModule.h>
#import <ReactCommon/RCTHost.h>
#include <ReactCommon/TurboModule.h>
`,
  );
  expect(findBypasses(dir)).toEqual([
    'react/a/Shared.h:1: react/renderer/components/androidswitch/AndroidSwitchShadowNode.h',
    'react/a/Shared.h:2: ReactCommon/JavaTurboModule.h',
    'react/a/Shared.h:3: ReactCommon/RCTHost.h',
  ]);
});

test('shared code does not select a platform', () => {
  expect(findPlatformChecks()).toEqual([]);
});

test('a platform check is reported with its file and line', () => {
  write(
    'react/a/Shared.h',
    `#pragma once
#if TARGET_OS_OSX
#endif
#if defined(__APPLE__) && !TARGET_OS_IOS
#endif
#if TARGET_OS_MAC
#endif
`,
  );
  write('react/a/platform/ios/Platform.mm', '#if TARGET_OS_OSX\n#endif\n');
  expect(findPlatformChecks(dir)).toEqual([
    'react/a/Shared.h:2: TARGET_OS_OSX',
    'react/a/Shared.h:4: TARGET_OS_IOS',
  ]);
});

test('a bypass is reported with its file and line', () => {
  write(
    'react/a/Shared.h',
    `#pragma once
#include <react/renderer/components/view/portable/Foo.h>
#include <react/renderer/graphics/HostFloatBindings.h>
#include <react/renderer/components/view/HostPlatformViewProps.h>
#include "Float.h"
#include <react/renderer/graphics/HostFloat.h>
`,
  );
  const allowed = '#include <react/renderer/graphics/Float.h>\n';
  write('react/a/platform/ios/Platform.mm', allowed);
  write('react/a/tests/SharedTest.cpp', allowed);
  expect(findBypasses(dir)).toEqual([
    'react/a/Shared.h:2: react/renderer/components/view/portable/Foo.h',
    'react/a/Shared.h:3: react/renderer/graphics/HostFloatBindings.h',
    'react/a/Shared.h:4: react/renderer/components/view/HostPlatformViewProps.h',
    'react/a/Shared.h:5: Float.h',
  ]);
});

test('every platform has the JavaScript modules that shared code imports', () => {
  expect(findMissingModules()).toEqual([]);
});

test('a missing JavaScript module is reported with its platform', () => {
  write(
    'Libraries/Clock.js',
    "import Clock from '@rn-agnostic/hostplatform/Clock';\n",
  );
  write(
    'Libraries/Light.js',
    "export * from '@rn-agnostic/hostplatform/Light';\n",
  );
  write('index.js', "require('@rn-agnostic/hostplatform/time/Zone');\n");
  write('hostplatform/unavailable/Light.js', '');

  expect(findMissingModules(dir)).toEqual([
    'ios has no js/Clock.js',
    'ios has no js/time/Zone.js',
    'macos has no js/Clock.js',
    'macos has no js/time/Zone.js',
    'android has no js/Clock.js',
    'android has no js/time/Zone.js',
  ]);
});

test('a stub does not replace a module that the platform must have', () => {
  write(
    'Libraries/Toast.js',
    "import '@rn-agnostic/hostplatform/ToastAndroid';\n",
  );
  write('hostplatform/unavailable/ToastAndroid.js', '');
  const folders = {ios: [], macos: [], android: []};

  expect(findMissingModules(dir, folders)).toEqual([
    'android has no js/ToastAndroid.js',
  ]);
});

test('the JavaScript modules import only files that the core has', () => {
  expect(findMissingCoreFiles()).toEqual([]);

  write('js/Clock.js', "import type {Time} from '@rn-agnostic/core/Gone';\n");
  expect(findMissingCoreFiles({ios: [path.join(dir, 'js')]})).toEqual([
    'ios: js/Clock.js imports Gone.js, and the core has no such file',
  ]);
});
