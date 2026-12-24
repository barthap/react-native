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

namespace facebook::react {

static_assert(
    std::default_initializable<hostplatform::imagemanager::ImageRequestParams> &&
        std::equality_comparable<hostplatform::imagemanager::ImageRequestParams>,
    "RN host point imagemanager.ImageRequestParams: ImageRequestParams must be default "
    "constructible and equality comparable");

} // namespace facebook::react
