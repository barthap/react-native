/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/FrameworksGuard.h>

#if !__has_include(<react/renderer/components/text/HostParagraphStateBindings.h>)
#error "RN host point text.ParagraphState: no HostParagraphStateBindings.h from the platform"
#endif
#include <react/renderer/components/text/HostParagraphStateBindings.h>

namespace facebook::react::hostplatform::text {

template <typename StateT>
concept ParagraphStateBinding = requires(const StateT &state) {
  state.attributedString;
  state.paragraphAttributes;
  state.layoutManager;
};

} // namespace facebook::react::hostplatform::text

namespace facebook::react {

static_assert(
    hostplatform::text::ParagraphStateBinding<hostplatform::text::ParagraphState>,
    "RN host point text.ParagraphState: ParagraphState must have attributedString, "
    "paragraphAttributes, and layoutManager");

} // namespace facebook::react
