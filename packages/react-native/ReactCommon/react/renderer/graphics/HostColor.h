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
#include <cstdint>
#include <functional>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct Color {};
void hostPlatformColorFromRGBA();
void hostPlatformColorFromComponents();
void colorComponentsFromHostPlatformColor();
void alphaFromHostPlatformColor();
void redFromHostPlatformColor();
void greenFromHostPlatformColor();
void blueFromHostPlatformColor();
void hostPlatformColorIsColorMeaningful();
void UndefinedColor();
} // namespace facebook::react::hostplatform::unbound

// The parentheses stop argument-dependent lookup.
namespace facebook::react::hostplatform::graphics::contract {
using namespace unbound;
using BoundColor = Color;

template <typename ColorT>
concept ColorValue = std::regular<ColorT> && requires(const ColorT &color) {
  static_cast<int32_t>(color);
  { std::hash<ColorT>{}(color) } -> std::convertible_to<std::size_t>;
};

template <typename ColorT, typename ComponentsT = ColorComponents, typename ChannelT = uint8_t>
concept ColorFunctions = requires(const ColorT &color, const ComponentsT &components, ChannelT channel) {
  { color == (UndefinedColor) } -> std::convertible_to<bool>;
  { (hostPlatformColorFromRGBA)(channel, channel, channel, channel) } -> std::same_as<ColorT>;
  { (hostPlatformColorFromComponents)(components) } -> std::same_as<ColorT>;
  { (colorComponentsFromHostPlatformColor)(color) } -> std::same_as<ColorComponents>;
  { (alphaFromHostPlatformColor)(color) } -> std::convertible_to<float>;
  { (redFromHostPlatformColor)(color) } -> std::convertible_to<float>;
  { (greenFromHostPlatformColor)(color) } -> std::convertible_to<float>;
  { (blueFromHostPlatformColor)(color) } -> std::convertible_to<float>;
  { (hostPlatformColorIsColorMeaningful)(color) } -> std::same_as<bool>;
};

} // namespace facebook::react::hostplatform::graphics::contract

namespace facebook::react {

static_assert(
    hostplatform::graphics::contract::ColorValue<hostplatform::graphics::contract::BoundColor>,
    "RN host point graphics.Color: Color must be a regular type that converts to int32_t and has std::hash");
static_assert(
    hostplatform::graphics::contract::ColorFunctions<hostplatform::graphics::contract::BoundColor>,
    "RN host point graphics.Color: UndefinedColor or a color function is missing or has the wrong type "
    "(see docs/CONTRACT.md)");

using Color = hostplatform::graphics::Color;
using hostplatform::graphics::hostPlatformColorFromRGBA;
using hostplatform::graphics::hostPlatformColorFromComponents;
using hostplatform::graphics::colorComponentsFromHostPlatformColor;
using hostplatform::graphics::alphaFromHostPlatformColor;
using hostplatform::graphics::redFromHostPlatformColor;
using hostplatform::graphics::greenFromHostPlatformColor;
using hostplatform::graphics::blueFromHostPlatformColor;
using hostplatform::graphics::hostPlatformColorIsColorMeaningful;
namespace HostPlatformColor {
using hostplatform::graphics::UndefinedColor;
} // namespace HostPlatformColor

} // namespace facebook::react
