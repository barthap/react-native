/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/graphics/HostFloatBindings.h>)
#error "RN host point graphics.Float: no HostFloatBindings.h from the platform"
#endif
#include <react/renderer/graphics/HostFloatBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct Float {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::graphics::contract {
using namespace unbound;
using BoundFloat = Float;
} // namespace facebook::react::hostplatform::graphics::contract

namespace facebook::react {

static_assert(
    std::floating_point<hostplatform::graphics::contract::BoundFloat>,
    "RN host point graphics.Float: Float must be a floating-point type");

using Float = hostplatform::graphics::Float;

} // namespace facebook::react
