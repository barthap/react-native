/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 */

import {Commands} from '@rn-agnostic/core/Libraries/Components/TextInput/RCTSingelineTextInputNativeComponent';

// This is the component for a single line, but the native side only looks at the
// name of the command, so the commands also work for a multiline text input.
export default Commands;
