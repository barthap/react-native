/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/graphics/HostPlatformColorParserBindings.h>)
#error "RN host point graphics.PlatformColorParser: no HostPlatformColorParserBindings.h from the platform"
#endif
#include <react/renderer/core/RawValue.h>
#include <react/renderer/graphics/Color.h>
#include <react/renderer/graphics/HostPlatformColorParserBindings.h>
#include <react/renderer/graphics/fromRawValueShared.h>
#include <react/utils/ContextContainer.h>

#include <concepts>
#include <cstdint>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
void parsePlatformColor();
} // namespace facebook::react::hostplatform::unbound

// The parentheses stop argument-dependent lookup.
namespace facebook::react::hostplatform::graphics::contract {
using namespace unbound;

template <typename ContextT>
concept PlatformColorParserBinding = requires(const ContextT &context, int32_t surfaceId, const RawValue &value) {
  { (parsePlatformColor)(context, surfaceId, value) } -> std::same_as<SharedColor>;
};

} // namespace facebook::react::hostplatform::graphics::contract

namespace facebook::react {

static_assert(
    hostplatform::graphics::contract::PlatformColorParserBinding<ContextContainer>,
    "RN host point graphics.PlatformColorParser: parsePlatformColor must take a "
    "ContextContainer, a surface ID, and a RawValue, and return SharedColor");

using hostplatform::graphics::parsePlatformColor;

// A template, so that a platform header that has its own function stays valid.
template <std::same_as<SharedColor> ColorT>
void fromRawValue(const ContextContainer &contextContainer, int32_t surfaceId, const RawValue &value, ColorT &result)
{
  fromRawValueShared(contextContainer, surfaceId, value, result, hostplatform::graphics::parsePlatformColor);
}

} // namespace facebook::react
