#!/bin/bash
# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

# Packs the packages that this fork changes, so that an app can install them.
# All other @react-native packages come from npm.
# Usage: scripts/host-platform/pack-preview.sh <output folder>

set -euo pipefail

mkdir -p "${1:?Usage: pack-preview.sh <output folder>}"
OUTPUT=$(cd "$1" && pwd)
cd "$(dirname "$0")/../.."

# The core package has headers that codegen creates. Build codegen, because an old build in lib/
# creates headers for another version.
yarn --cwd packages/react-native-codegen build

# The TypeScript types are not in git. The release build also creates them.
node scripts/js-api/build-types --skip-snapshot

cd packages

for package in react-native react-native-ios react-native-android react-native-macos virtualized-lists jest-preset; do
  npm pack "./$package" --pack-destination "$OUTPUT" --silent
done
