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
using facebook::react::hostPlatformColorFromRGBA;
using facebook::react::hostPlatformColorFromComponents;
using facebook::react::colorComponentsFromHostPlatformColor;
using facebook::react::alphaFromHostPlatformColor;
using facebook::react::redFromHostPlatformColor;
using facebook::react::greenFromHostPlatformColor;
using facebook::react::blueFromHostPlatformColor;
using facebook::react::hostPlatformColorIsColorMeaningful;
using HostPlatformColor::UndefinedColor;

} // namespace facebook::react::hostplatform::graphics
