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
  findPoints,
} = require('../check-contract');
const {spawnSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');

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

// Compiles only the declaring header, with the bindings from `dir`.
function compile(point) {
  const include = [dir, REACT_COMMON, path.join(REACT_COMMON, 'runtimeexecutor')];
  const result = spawnSync(
    'clang++',
    [
      '-std=c++20',
      '-fsyntax-only',
      ...include.map(folder => `-I${folder}`),
      '-x',
      'c++',
      '-',
    ],
    {encoding: 'utf8', input: `#include <${point.header}>\n`},
  );
  return {status: result.status, stderr: result.stderr};
}

const points = findPoints();

test('there are 14 points and the contract document lists the same ones', () => {
  expect(points).toHaveLength(14);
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

test('a binding of the wrong type is an error that names the point', () => {
  const point = points.find(({name}) => name === 'graphics.Color');
  write(
    point.bindings,
    `#pragma once
#include <memory>
#include <react/renderer/graphics/ColorComponents.h>
namespace facebook::react::hostplatform::graphics {
using Color = std::unique_ptr<int>;
Color colorFromComponents(ColorComponents components);
ColorComponents colorComponentsFromColor(const Color &color);
}
`,
  );
  const {status, stderr} = compile(point);
  expect(status).not.toBe(0);
  expect(stderr).toContain('RN host point graphics.Color: Color must be');
});

test('a correct binding compiles', () => {
  const point = points.find(({name}) => name === 'graphics.Float');
  write(
    point.bindings,
    '#pragma once\nnamespace facebook::react::hostplatform::graphics { using Float = float; }\n',
  );
  expect(compile(point)).toEqual({status: 0, stderr: ''});
});

test('shared code does not bypass the contract', () => {
  expect(findBypasses()).toEqual([]);
});

test('a bypass is reported with its file and line', () => {
  write(
    'react/a/Shared.h',
    `#pragma once
#include <react/renderer/components/view/platform/cxx/Foo.h>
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
    'react/a/Shared.h:2: react/renderer/components/view/platform/cxx/Foo.h',
    'react/a/Shared.h:3: react/renderer/graphics/HostFloatBindings.h',
    'react/a/Shared.h:4: react/renderer/components/view/HostPlatformViewProps.h',
    'react/a/Shared.h:5: Float.h',
  ]);
});
