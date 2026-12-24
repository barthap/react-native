/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/components/view/HostTouchBindings.h>)
#error "RN host point view.Touch: no HostTouchBindings.h from the platform"
#endif
#include <react/renderer/components/view/BaseTouch.h>
#include <react/renderer/components/view/HostTouchBindings.h>

#include <concepts>

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::view::Touch, BaseTouch>,
    "RN host point view.Touch: Touch must derive from BaseTouch");

} // namespace facebook::react
