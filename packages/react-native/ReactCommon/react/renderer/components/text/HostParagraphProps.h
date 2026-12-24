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

namespace facebook::react {

static_assert(
    std::derived_from<hostplatform::text::ParagraphProps, BaseParagraphProps>,
    "RN host point text.ParagraphProps: ParagraphProps must derive from BaseParagraphProps");

} // namespace facebook::react
