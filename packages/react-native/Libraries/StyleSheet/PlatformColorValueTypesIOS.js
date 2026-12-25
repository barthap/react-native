/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

import type {ColorValue} from './StyleSheet';

// $FlowFixMe[cannot-resolve-module] Metro finds the module of the platform.
import * as HostPlatformColor from '@rn-agnostic/hostplatform/PlatformColorValueTypesIOS';

export type DynamicColorIOSTuple = {
  light: ColorValue,
  dark: ColorValue,
  highContrastLight?: ColorValue,
  highContrastDark?: ColorValue,
};

/**
 * Specify color to display depending on the current system appearance settings
 *
 * @param tuple Colors you want to use for "light mode" and "dark mode"
 * @platform ios
 */
export const DynamicColorIOS: (tuple: DynamicColorIOSTuple) => ColorValue =
  HostPlatformColor.DynamicColorIOS;
