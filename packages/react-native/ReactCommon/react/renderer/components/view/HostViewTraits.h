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

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
void formsStackingContext();
void formsView();
void isKeyboardFocusable();
} // namespace facebook::react::hostplatform::unbound

// The parentheses stop argument-dependent lookup.
namespace facebook::react::hostplatform::view::contract {
using namespace unbound;

template <typename PropsT>
concept ViewTraitsBinding = requires(const PropsT &props) {
  { (formsStackingContext)(props) } -> std::same_as<bool>;
  { (formsView)(props) } -> std::same_as<bool>;
  { (isKeyboardFocusable)(props) } -> std::same_as<bool>;
};

} // namespace facebook::react::hostplatform::view::contract

namespace facebook::react {

static_assert(
    hostplatform::view::contract::ViewTraitsBinding<ViewProps>,
    "RN host point view.ViewTraits: formsStackingContext, formsView, and isKeyboardFocusable must take "
    "const ViewProps & and return bool");

} // namespace facebook::react
