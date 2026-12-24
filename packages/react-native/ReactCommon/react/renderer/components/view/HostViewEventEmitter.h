/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/components/view/HostViewEventEmitterBindings.h>)
#error "RN host point view.ViewEventEmitter: no HostViewEventEmitterBindings.h from the platform"
#endif
#include <react/renderer/components/view/BaseViewEventEmitter.h>
#include <react/renderer/components/view/HostViewEventEmitterBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct ViewEventEmitter {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::view::contract {
using namespace unbound;
using BoundViewEventEmitter = ViewEventEmitter;
} // namespace facebook::react::hostplatform::view::contract

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::view::contract::BoundViewEventEmitter, BaseViewEventEmitter>,
    "RN host point view.ViewEventEmitter: ViewEventEmitter must derive from BaseViewEventEmitter");

} // namespace facebook::react
