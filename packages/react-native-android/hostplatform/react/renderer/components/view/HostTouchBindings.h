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

// The common fields of a touch are enough for this platform.
inline void setTouchPayload(jsi::Runtime & /*runtime*/, jsi::Object & /*payload*/, const Touch & /*touch*/) {}

} // namespace facebook::react::hostplatform::view
