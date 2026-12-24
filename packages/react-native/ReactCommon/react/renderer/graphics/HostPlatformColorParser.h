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
#include <react/utils/ContextContainer.h>

#include <concepts>
#include <cstdint>

namespace facebook::react::hostplatform::graphics {

template <typename ContextT>
concept PlatformColorParserBinding = requires(const ContextT &context, int32_t surfaceId, const RawValue &value) {
  { parsePlatformColor(context, surfaceId, value) } -> std::same_as<SharedColor>;
};

} // namespace facebook::react::hostplatform::graphics

namespace facebook::react {

static_assert(
    hostplatform::graphics::PlatformColorParserBinding<ContextContainer>,
    "RN host point graphics.PlatformColorParser: parsePlatformColor must take a "
    "ContextContainer, a surface ID, and a RawValue, and return SharedColor");

} // namespace facebook::react
