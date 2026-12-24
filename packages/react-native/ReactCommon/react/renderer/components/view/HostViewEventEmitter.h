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

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::view::ViewEventEmitter, BaseViewEventEmitter>,
    "RN host point view.ViewEventEmitter: ViewEventEmitter must derive from BaseViewEventEmitter");

} // namespace facebook::react
