/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

import type {Args} from '@rn-agnostic/core/Libraries/Alert/NativeAlertManager';

import NativeAlertManager from '@rn-agnostic/core/Libraries/Alert/NativeAlertManager';

export function alertWithArgs(
  args: Args,
  callback: (id: number, value: string) => void,
): void {
  if (NativeAlertManager == null) {
    return;
  }
  NativeAlertManager.alertWithArgs(args, callback);
}
