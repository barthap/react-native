# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

cmake_minimum_required(VERSION 3.13)
set(CMAKE_VERBOSE_MAKEFILE on)

include(${REACT_COMMON_DIR}/cmake-utils/react-native-host-platform.cmake)
include(${REACT_COMMON_DIR}/cmake-utils/react-native-flags.cmake)

file(GLOB bridgeless_SRC "*.cpp")

add_library(bridgeless
        OBJECT
        ${bridgeless_SRC}
)
target_compile_reactnative_options(bridgeless PRIVATE)
if(${CMAKE_BUILD_TYPE} MATCHES Debug OR REACT_NATIVE_DEBUG_OPTIMIZED)
  target_compile_options(bridgeless PRIVATE
          -DHERMES_ENABLE_DEBUGGER=1
          -DREACT_NATIVE_DEBUGGER_ENABLED=1
          -DREACT_NATIVE_DEBUGGER_ENABLED_DEVONLY=1
  )
endif ()
target_include_directories(bridgeless PUBLIC .)

react_native_host_platform(react/runtime
        LINKS platform_LINKS)

target_link_libraries(
        bridgeless
        jserrorhandler
        ${platform_LINKS}
        jsi
        jsitooling
        jsireact
        react_cxxstableapi
        react_utils
        jsinspector
        react_featureflags
        react_performance_timeline
        react_utils
)
