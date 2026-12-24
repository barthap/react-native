/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/FrameworksGuard.h>

#if !__has_include(<react/renderer/components/scrollview/HostScrollViewPropsBindings.h>)
#error "RN host point scrollview.ScrollViewProps: no HostScrollViewPropsBindings.h from the platform"
#endif
#include <react/renderer/components/scrollview/BaseScrollViewProps.h>
#include <react/renderer/components/scrollview/HostScrollViewPropsBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct ScrollViewProps {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::scrollview::contract {
using namespace unbound;
using BoundScrollViewProps = ScrollViewProps;
} // namespace facebook::react::hostplatform::scrollview::contract

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::scrollview::contract::BoundScrollViewProps, BaseScrollViewProps>,
    "RN host point scrollview.ScrollViewProps: ScrollViewProps must derive from BaseScrollViewProps");

} // namespace facebook::react
