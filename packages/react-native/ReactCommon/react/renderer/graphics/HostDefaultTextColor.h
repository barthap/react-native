/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/graphics/HostDefaultTextColorBindings.h>)
#error "RN host point graphics.DefaultTextColor: no HostDefaultTextColorBindings.h from the platform"
#endif
#include <react/renderer/graphics/Color.h>
#include <react/renderer/graphics/HostDefaultTextColorBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
void defaultForegroundTextColor();
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::graphics::contract {
using namespace unbound;

using DefaultTextColorFunction = decltype(&defaultForegroundTextColor);

} // namespace facebook::react::hostplatform::graphics::contract

namespace facebook::react {

static_assert(
    std::same_as<hostplatform::graphics::contract::DefaultTextColorFunction, SharedColor (*)()>,
    "RN host point graphics.DefaultTextColor: defaultForegroundTextColor must "
    "take no arguments and return SharedColor");

using hostplatform::graphics::defaultForegroundTextColor;

} // namespace facebook::react
