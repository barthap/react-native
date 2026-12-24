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

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct Touch {};
void setTouchPayload();
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::view::contract {
using namespace unbound;
using BoundTouch = Touch;

// The parentheses stop argument-dependent lookup.
template <typename TouchT>
concept TouchPayloadBinding = requires(jsi::Runtime &runtime, jsi::Object &payload, const TouchT &touch) {
  { (setTouchPayload)(runtime, payload, touch) } -> std::same_as<void>;
};

} // namespace facebook::react::hostplatform::view::contract

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::view::contract::BoundTouch, BaseTouch>,
    "RN host point view.Touch: Touch must derive from BaseTouch");
static_assert(
    hostplatform::view::contract::TouchPayloadBinding<hostplatform::view::contract::BoundTouch>,
    "RN host point view.Touch: setTouchPayload must take a jsi::Runtime, a "
    "jsi::Object, and a Touch, and return void");

} // namespace facebook::react
