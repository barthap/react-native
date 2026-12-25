/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @format
 * @flow strict-local
 */

// [macOS]

'use strict';

import type {ColorValue} from './StyleSheet';

// $FlowFixMe[cannot-resolve-module] Metro finds the module of the platform.
import * as HostPlatformColor from '@rn-agnostic/hostplatform/PlatformColorValueTypesMacOS';

export type DynamicColorMacOSTuple = {
  light: ColorValue,
  dark: ColorValue,
  highContrastLight?: ColorValue,
  highContrastDark?: ColorValue,
};

export const DynamicColorMacOS: (tuple: DynamicColorMacOSTuple) => ColorValue =
  HostPlatformColor.DynamicColorMacOS;

export type SystemEffectMacOS =
  'none' | 'pressed' | 'deepPressed' | 'disabled' | 'rollover';

export const ColorWithSystemEffectMacOS: (
  color: ColorValue,
  effect: SystemEffectMacOS,
) => ColorValue = HostPlatformColor.ColorWithSystemEffectMacOS;
