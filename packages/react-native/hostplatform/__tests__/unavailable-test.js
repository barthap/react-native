/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 */

'use strict';

// Jest uses the iOS platform, which does not have these modules.
describe('optional modules that the platform does not have', () => {
  it('keeps the Android components importable', () => {
    const DrawerLayoutAndroid =
      require('../../Libraries/Components/DrawerAndroid/DrawerLayoutAndroid').default;
    const ProgressBarAndroid =
      require('../../Libraries/Components/ProgressBarAndroid/ProgressBarAndroid').default;
    const ToastAndroid =
      require('../../Libraries/Components/ToastAndroid/ToastAndroid').default;

    expect(DrawerLayoutAndroid).toBeDefined();
    expect(ProgressBarAndroid).toBeDefined();
    expect(ToastAndroid.SHORT).toBe(0);
  });

  it('throws when an app uses a color of another platform', () => {
    const {
      DynamicColorMacOS,
    } = require('../../Libraries/StyleSheet/PlatformColorValueTypesMacOS');

    expect(() => DynamicColorMacOS({dark: 'black', light: 'white'})).toThrow(
      'DynamicColorMacOS is not available on this platform.',
    );
  });
});
