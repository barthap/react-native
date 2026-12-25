/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 */

// The platform package has this module. The contract is legacySendAccessibilityEvent.js.flow.
// $FlowFixMe[cannot-resolve-module] Metro finds the module of the platform.
import legacySendAccessibilityEvent from '@rn-agnostic/hostplatform/legacySendAccessibilityEvent';

export default legacySendAccessibilityEvent;
