/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/FrameworksGuard.h>

#if !__has_include(<react/utils/HostLowPriorityExecutorBindings.h>)
#error "RN host point utils.LowPriorityExecutor: no HostLowPriorityExecutorBindings.h from the platform"
#endif
#include <react/utils/HostLowPriorityExecutorBindings.h>

#include <functional>
#include <utility>

// If the platform does not supply a name, the check below finds this one.
namespace facebook::react::hostplatform::unbound {
void execute();
} // namespace facebook::react::hostplatform::unbound

// The parentheses stop argument-dependent lookup.
namespace facebook::react::hostplatform::utils::contract {
using namespace unbound;

template <typename WorkT>
concept LowPriorityExecutorBinding = requires(WorkT work) { (execute)(std::move(work)); };

} // namespace facebook::react::hostplatform::utils::contract

namespace facebook::react {

static_assert(
    hostplatform::utils::contract::LowPriorityExecutorBinding<std::function<void()>>,
    "RN host point utils.LowPriorityExecutor: execute must take std::function<void()> &&");

namespace LowPriorityExecutor {
using hostplatform::utils::execute;
} // namespace LowPriorityExecutor

} // namespace facebook::react
