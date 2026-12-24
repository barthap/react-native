# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

cmake_minimum_required(VERSION 3.13)
set(CMAKE_VERBOSE_MAKEFILE on)

include(${REACT_COMMON_DIR}/cmake-utils/react-native-host-platform.cmake)
include(${REACT_COMMON_DIR}/cmake-utils/react-native-flags.cmake)

react_native_host_platform(react/renderer/graphics
        SOURCES platform_SRC
        INCLUDE_DIRS platform_DIR
        LINKS platform_LINKS)
file(GLOB react_renderer_graphics_SRC CONFIGURE_DEPENDS *.cpp ${platform_SRC})
add_library(react_renderer_graphics OBJECT ${react_renderer_graphics_SRC})

target_include_directories(react_renderer_graphics
        PUBLIC
          ${REACT_COMMON_DIR}
          ${platform_DIR}
        )
target_include_directories(react_renderer_graphics INTERFACE ${REACT_COMMON_DIR}/react/renderer/graphics)

target_link_libraries(react_renderer_graphics
        PUBLIC
          ${platform_LINKS}
          folly_runtime
          react_cxxstableapi
          react_renderer_debug
          react_utils
        PRIVATE
          glog
          react_debug
          react_featureflags
          react_renderer_css
)
target_compile_reactnative_options(react_renderer_graphics PRIVATE)
target_compile_options(react_renderer_graphics PRIVATE -Wpedantic)
