/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/graphics/HostColorBindings.h>)
#error "RN host point graphics.Color: no HostColorBindings.h from the platform"
#endif
#include <react/renderer/graphics/ColorComponents.h>
#include <react/renderer/graphics/HostColorBindings.h>

#include <concepts>

namespace facebook::react::hostplatform::graphics {

template <typename ColorT>
concept ColorBinding = requires(const ColorT &color, const ColorComponents &components) {
  { colorComponentsFromColor(color) } -> std::same_as<ColorComponents>;
  { static_cast<ColorT>(colorFromComponents(components)) } -> std::same_as<ColorT>;
};

} // namespace facebook::react::hostplatform::graphics

namespace facebook::react {

static_assert(
    std::regular<hostplatform::graphics::Color>,
    "RN host point graphics.Color: Color must be a regular type");
static_assert(
    hostplatform::graphics::ColorBinding<hostplatform::graphics::Color>,
    "RN host point graphics.Color: colorFromComponents and colorComponentsFromColor "
    "must convert between Color and ColorComponents");

} // namespace facebook::react
