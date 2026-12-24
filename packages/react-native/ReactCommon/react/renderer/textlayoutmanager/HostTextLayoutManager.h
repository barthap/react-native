/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/FrameworksGuard.h>

#if !__has_include(<react/renderer/textlayoutmanager/HostTextLayoutManagerBindings.h>)
#error "RN host point textlayoutmanager.TextLayoutManager: no HostTextLayoutManagerBindings.h from the platform"
#endif
#include <react/renderer/attributedstring/AttributedStringBox.h>
#include <react/renderer/attributedstring/ParagraphAttributes.h>
#include <react/renderer/core/LayoutConstraints.h>
#include <react/renderer/textlayoutmanager/HostTextLayoutManagerBindings.h>
#include <react/renderer/textlayoutmanager/TextLayoutContext.h>
#include <react/renderer/textlayoutmanager/TextMeasureCache.h>
#include <react/utils/ContextContainer.h>

#include <concepts>
#include <memory>

namespace facebook::react::hostplatform::textlayoutmanager {

template <typename ManagerT>
concept TextLayoutManagerBinding =
    std::constructible_from<ManagerT, const std::shared_ptr<const ContextContainer> &> &&
    requires(
        const ManagerT &manager,
        const AttributedStringBox &string,
        const ParagraphAttributes &attributes,
        const TextLayoutContext &context,
        const LayoutConstraints &constraints) {
      { manager.measure(string, attributes, context, constraints) } -> std::same_as<TextMeasurement>;
    };

} // namespace facebook::react::hostplatform::textlayoutmanager

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct TextLayoutManager {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::textlayoutmanager::contract {
using namespace unbound;
using BoundTextLayoutManager = TextLayoutManager;
} // namespace facebook::react::hostplatform::textlayoutmanager::contract

namespace facebook::react {

static_assert(
    hostplatform::textlayoutmanager::TextLayoutManagerBinding<
        hostplatform::textlayoutmanager::contract::BoundTextLayoutManager>,
    "RN host point textlayoutmanager.TextLayoutManager: TextLayoutManager must be "
    "constructible from a ContextContainer, and measure must return TextMeasurement");

using TextLayoutManager = hostplatform::textlayoutmanager::TextLayoutManager;

} // namespace facebook::react
