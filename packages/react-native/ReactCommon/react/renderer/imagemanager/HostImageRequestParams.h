/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/UmbrellaGuard.h>

#if !__has_include(<react/renderer/imagemanager/HostImageRequestParamsBindings.h>)
#error "RN host point imagemanager.ImageRequestParams: no HostImageRequestParamsBindings.h from the platform"
#endif
#include <react/renderer/imagemanager/HostImageRequestParamsBindings.h>

#include <concepts>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
struct ImageRequestParams {};
} // namespace facebook::react::hostplatform::unbound

namespace facebook::react::hostplatform::imagemanager::contract {
using namespace unbound;
using BoundImageRequestParams = ImageRequestParams;
} // namespace facebook::react::hostplatform::imagemanager::contract

namespace facebook::react {

static_assert(
    std::default_initializable<hostplatform::imagemanager::contract::BoundImageRequestParams> &&
        std::equality_comparable<hostplatform::imagemanager::contract::BoundImageRequestParams>,
    "RN host point imagemanager.ImageRequestParams: ImageRequestParams must be default "
    "constructible and equality comparable");

using ImageRequestParams = hostplatform::imagemanager::ImageRequestParams;

} // namespace facebook::react
