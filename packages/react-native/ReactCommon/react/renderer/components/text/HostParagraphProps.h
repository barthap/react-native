/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/FrameworksGuard.h>

#if !__has_include(<react/renderer/components/text/HostParagraphPropsBindings.h>)
#error "RN host point text.ParagraphProps: no HostParagraphPropsBindings.h from the platform"
#endif
#include <react/renderer/components/text/BaseParagraphProps.h>
#include <react/renderer/components/text/HostParagraphPropsBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct ParagraphProps {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::text::contract {
using namespace unbound;
using BoundParagraphProps = ParagraphProps;
} // namespace facebook::react::hostplatform::text::contract

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::text::contract::BoundParagraphProps, BaseParagraphProps>,
    "RN host point text.ParagraphProps: ParagraphProps must derive from BaseParagraphProps");

} // namespace facebook::react
