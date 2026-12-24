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

const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRIPT = path.join(__dirname, '..', 'react-native-xcode.sh');

// Runs the Xcode bundle step with a fake CLI that records its arguments.
function bundledEntryFile(platformName, entryFiles) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-xcode-'));
  try {
    for (const file of entryFiles) {
      fs.writeFileSync(path.join(root, file), '// entry');
    }
    const argsFile = path.join(root, 'args.json');
    const cli = path.join(root, 'cli.js');
    fs.writeFileSync(
      cli,
      `require('fs').writeFileSync(${JSON.stringify(argsFile)}, JSON.stringify(process.argv));`,
    );
    spawnSync('bash', [SCRIPT], {
      env: {
        PATH: process.env.PATH,
        NODE_BINARY: process.execPath,
        CLI_PATH: cli,
        CONFIGURATION: 'Release',
        PLATFORM_NAME: platformName,
        PROJECT_ROOT: root,
        PROJECT_DIR: root,
        PODS_ROOT: root,
        CONFIGURATION_BUILD_DIR: root,
        UNLOCALIZED_RESOURCES_FOLDER_PATH: 'resources',
        USE_HERMES: 'false',
      },
    });
    const args = JSON.parse(fs.readFileSync(argsFile, 'utf8'));
    return args[args.indexOf('--entry-file') + 1];
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
}

describe('react-native-xcode.sh entry file', () => {
  const both = ['index.js', 'index.ios.js', 'index.macos.js'];

  it('uses the entry file of the platform that Xcode builds', () => {
    expect(bundledEntryFile('iphoneos', both)).toBe('index.ios.js');
    expect(bundledEntryFile('macosx', both)).toBe('index.macos.js');
  });

  it('does not use the entry file of another platform', () => {
    expect(bundledEntryFile('iphoneos', ['index.js', 'index.macos.js'])).toBe(
      'index.js',
    );
    expect(bundledEntryFile('macosx', ['index.js', 'index.ios.js'])).toBe(
      'index.js',
    );
  });
});
