/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#include <react/renderer/components/view/HostPlatformTouch.h>

namespace facebook::react::hostplatform::view {

using Touch = HostPlatformTouch;

// Adds the mouse button and the modifier keys to the common fields of a touch.
inline void setTouchPayload(jsi::Runtime &runtime, jsi::Object &payload, const Touch &touch)
{
  payload.setProperty(runtime, "button", touch.button);
  payload.setProperty(runtime, "altKey", touch.altKey);
  payload.setProperty(runtime, "ctrlKey", touch.ctrlKey);
  payload.setProperty(runtime, "shiftKey", touch.shiftKey);
  payload.setProperty(runtime, "metaKey", touch.metaKey);
}

} // namespace facebook::react::hostplatform::view
