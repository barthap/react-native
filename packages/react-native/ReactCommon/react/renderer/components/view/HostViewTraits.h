/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/components/view/HostViewTraitsBindings.h>)
#error "RN host point view.ViewTraits: no HostViewTraitsBindings.h from the platform"
#endif
#include <react/renderer/components/view/HostViewTraitsBindings.h>
#include <react/renderer/components/view/ViewProps.h>

#include <concepts>

namespace facebook::react::hostplatform::view {

template <typename PropsT>
concept ViewTraitsBinding = requires(const PropsT &props) {
  { formsStackingContext(props) } -> std::same_as<bool>;
  { formsView(props) } -> std::same_as<bool>;
  { isKeyboardFocusable(props) } -> std::same_as<bool>;
};

} // namespace facebook::react::hostplatform::view

namespace facebook::react {

static_assert(
    hostplatform::view::ViewTraitsBinding<ViewProps>,
    "RN host point view.ViewTraits: formsStackingContext, formsView, and isKeyboardFocusable must take "
    "const ViewProps & and return bool");

} // namespace facebook::react
