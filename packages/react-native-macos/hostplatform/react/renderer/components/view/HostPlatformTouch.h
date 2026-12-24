/*
 * Copyright (c) Microsoft Corporation.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

 // [macOS]

#pragma once

#include <react/renderer/components/view/BaseTouch.h>

namespace facebook::react {

struct HostPlatformTouch : BaseTouch {
  /*
   * The button indicating which pointer is used.
   */
  int button{0};

  /*
   * Flags indicating if the modifier keys are pressed.
   */
  bool altKey{false};
  bool ctrlKey{false};
  bool shiftKey{false};
  bool metaKey{false};
};

} // namespace facebook::react
