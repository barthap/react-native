/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#pragma once

#include <react/cxxstableapi/PrivateGuard.h>

#if !__has_include(<ReactCommon/HostRuntimeExecutorSyncBindings.h>)
#error "RN host point runtimeexecutor.SyncUIThread: no HostRuntimeExecutorSyncBindings.h from the platform"
#endif
#include <ReactCommon/HostRuntimeExecutorSyncBindings.h>
#include <ReactCommon/RuntimeExecutor.h>
#include <jsi/jsi.h>

#include <functional>
#include <utility>

namespace facebook::react::hostplatform::runtimeexecutor {

template <typename WorkT>
concept SyncUIThreadBinding = requires(const RuntimeExecutor &runtimeExecutor, WorkT work) {
  executeSynchronouslyOnSameThread_CAN_DEADLOCK(runtimeExecutor, std::move(work));
};

} // namespace facebook::react::hostplatform::runtimeexecutor

namespace facebook::react {

static_assert(
    hostplatform::runtimeexecutor::SyncUIThreadBinding<std::function<void(jsi::Runtime &)>>,
    "RN host point runtimeexecutor.SyncUIThread: executeSynchronouslyOnSameThread_CAN_DEADLOCK "
    "must take a RuntimeExecutor and a function that takes jsi::Runtime &");

} // namespace facebook::react
