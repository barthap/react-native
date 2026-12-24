/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/components/view/HostViewPropsBindings.h>)
#error "RN host point view.ViewProps: no HostViewPropsBindings.h from the platform"
#endif
#include <react/renderer/components/view/BaseViewProps.h>
#include <react/renderer/components/view/HostViewPropsBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct ViewProps {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::view::contract {
using namespace unbound;
using BoundViewProps = ViewProps;
} // namespace facebook::react::hostplatform::view::contract

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::view::contract::BoundViewProps, BaseViewProps>,
    "RN host point view.ViewProps: ViewProps must derive from BaseViewProps");

} // namespace facebook::react
