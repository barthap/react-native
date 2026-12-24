/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#include <react/renderer/graphics/HostPlatformColor.h>

namespace facebook::react::hostplatform::graphics {

using Color = facebook::react::Color;

inline Color colorFromComponents(ColorComponents components)
{
  return hostPlatformColorFromComponents(components);
}

inline ColorComponents colorComponentsFromColor(Color color)
{
  return colorComponentsFromHostPlatformColor(color);
}

} // namespace facebook::react::hostplatform::graphics
