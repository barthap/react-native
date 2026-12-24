# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

cmake_minimum_required(VERSION 3.13)
set(CMAKE_VERBOSE_MAKEFILE on)

include(${REACT_COMMON_DIR}/cmake-utils/react-native-host-platform.cmake)
include(${REACT_COMMON_DIR}/cmake-utils/react-native-flags.cmake)

react_native_host_platform(react/renderer/components/progressbar
        SOURCES platform_SRC INCLUDE_DIRS platform_DIR LINKS platform_LINKS)
file(GLOB rrc_progressbar_SRC CONFIGURE_DEPENDS ${platform_SRC})
add_library(rrc_progressbar OBJECT ${rrc_progressbar_SRC})

target_include_directories(rrc_progressbar
        PUBLIC
        ${platform_DIR}
)

target_link_libraries(rrc_progressbar
        ${platform_LINKS}
        glog
        folly_runtime
        glog_init
        react_codegen_rncore
        react_cxxstableapi
        react_debug
        react_renderer_componentregistry
        react_renderer_core
        react_renderer_debug
        react_renderer_graphics
        react_renderer_uimanager
        rrc_view
        yoga
)
target_compile_reactnative_options(rrc_progressbar PRIVATE)
target_compile_options(rrc_progressbar PRIVATE -Wpedantic)
