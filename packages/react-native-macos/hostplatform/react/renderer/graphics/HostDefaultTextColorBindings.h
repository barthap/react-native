/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#include <react/renderer/graphics/Color.h>

#include <string>
#include <vector>

namespace facebook::react::hostplatform::graphics {

// The system label color follows the light and dark appearance.
inline SharedColor defaultForegroundTextColor()
{
  static SharedColor color = [] {
    std::vector<std::string> items = {"labelColor"};
    return SharedColor(Color::createSemanticColor(items));
  }();
  return color;
}

} // namespace facebook::react::hostplatform::graphics
