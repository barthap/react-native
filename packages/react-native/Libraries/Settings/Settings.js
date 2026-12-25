/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

// $FlowFixMe[cannot-resolve-module] Metro finds the module of the platform.
import HostSettings from '@rn-agnostic/hostplatform/Settings';

const Settings: {
  get<T = unknown>(key: string): ?T,
  set(settings: {[string]: unknown, ...}): void,
  watchKeys(keys: string | Array<string>, callback: () => void): number,
  clearWatch(watchId: number): void,
  ...
} = HostSettings;

export default Settings;
