# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

cmake_minimum_required(VERSION 3.13)
set(CMAKE_VERBOSE_MAKEFILE on)

include(${REACT_COMMON_DIR}/cmake-utils/react-native-host-platform.cmake)
include(${REACT_COMMON_DIR}/cmake-utils/react-native-flags.cmake)

react_native_host_platform(react/renderer/components/scrollview
        SOURCES platform_SRC
        INCLUDE_DIRS platform_DIR
        PRIVATE_INCLUDE_DIRS platform_DIR_PRIVATE)
file(GLOB rrc_scrollview_SRC CONFIGURE_DEPENDS *.cpp ${platform_SRC})
add_library(rrc_scrollview STATIC ${rrc_scrollview_SRC})

target_include_directories(rrc_scrollview PUBLIC ${REACT_COMMON_DIR} . ${platform_DIR})

target_include_directories(rrc_scrollview PRIVATE ${platform_DIR_PRIVATE})

target_link_libraries(rrc_scrollview
        glog
        folly_runtime
        glog_init
        jsi
        react_cxxstableapi
        react_debug
        react_renderer_core
        react_renderer_debug
        react_renderer_graphics
        react_renderer_mapbuffer
        rrc_view
        yoga
)
target_compile_reactnative_options(rrc_scrollview PRIVATE)
target_compile_options(rrc_scrollview PRIVATE -Wpedantic)
