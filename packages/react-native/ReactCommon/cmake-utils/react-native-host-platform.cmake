# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

include_guard()

# Returns what the selected host platform supplies for one ReactCommon library.
# The platform is the package.json in RN_HOST_PLATFORM_MANIFEST. There is no
# default platform. A library without an entry gets empty lists, except that
# INCLUDE_DIRS always contains the folder with the platform's bindings.
# A path that starts with "./" is relative to the platform package. Other paths
# are relative to the library in ReactCommon.
#
# react_native_host_platform(react/renderer/graphics
#   SOURCES platform_SRC INCLUDE_DIRS platform_DIR
#   PRIVATE_INCLUDE_DIRS platform_DIR_PRIVATE LINKS platform_LINKS)
function(react_native_host_platform library)
  cmake_parse_arguments(PARSE_ARGV 1 ARG "" "SOURCES;INCLUDE_DIRS;PRIVATE_INCLUDE_DIRS;LINKS" "")

  if(NOT RN_HOST_PLATFORM_MANIFEST)
    message(FATAL_ERROR "RN host platform is not set. Pass -DRN_HOST_PLATFORM_MANIFEST=<package.json of the platform>.")
  endif()
  if(NOT EXISTS "${RN_HOST_PLATFORM_MANIFEST}")
    message(FATAL_ERROR "RN host platform manifest does not exist: ${RN_HOST_PLATFORM_MANIFEST}")
  endif()
  set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS "${RN_HOST_PLATFORM_MANIFEST}")
  file(READ "${RN_HOST_PLATFORM_MANIFEST}" manifest)
  string(JSON bindings ERROR_VARIABLE error GET "${manifest}" reactNative platform hostPlatform)
  if(error)
    message(FATAL_ERROR "No reactNative.platform in ${RN_HOST_PLATFORM_MANIFEST}")
  endif()

  get_filename_component(manifest_dir "${RN_HOST_PLATFORM_MANIFEST}" DIRECTORY)
  get_filename_component(bindings "${bindings}" ABSOLUTE BASE_DIR "${manifest_dir}")
  if(NOT IS_DIRECTORY "${bindings}")
    message(FATAL_ERROR "The bindings folder of the RN host platform does not exist: ${bindings}")
  endif()

  string(JSON count ERROR_VARIABLE error LENGTH "${manifest}" reactNative platform libraries)
  if(NOT error AND count GREATER 0)
    math(EXPR last "${count} - 1")
    foreach(index RANGE ${last})
      string(JSON name MEMBER "${manifest}" reactNative platform libraries ${index})
      if(NOT IS_DIRECTORY "${REACT_COMMON_DIR}/${name}")
        message(FATAL_ERROR "Unknown library '${name}' in ${RN_HOST_PLATFORM_MANIFEST}")
      endif()
    endforeach()
  endif()

  foreach(field sources includeDirs privateIncludeDirs links)
    set(${field} "")
    string(JSON length ERROR_VARIABLE error
      LENGTH "${manifest}" reactNative platform libraries "${library}" ${field})
    if(NOT error AND length GREATER 0)
      math(EXPR last "${length} - 1")
      foreach(index RANGE ${last})
        string(JSON value GET "${manifest}" reactNative platform libraries "${library}" ${field} ${index})
        if(NOT field STREQUAL "links")
          if(value MATCHES "^\\./")
            string(SUBSTRING "${value}" 2 -1 value)
            set(value "${manifest_dir}/${value}")
          else()
            set(value "${REACT_COMMON_DIR}/${library}/${value}")
          endif()
          file(GLOB matches "${value}")
          if(NOT matches)
            message(FATAL_ERROR "'${value}' in ${RN_HOST_PLATFORM_MANIFEST} matches no file or folder")
          endif()
        endif()
        list(APPEND ${field} "${value}")
      endforeach()
    endif()
  endforeach()

  list(APPEND includeDirs "${bindings}")

  foreach(pair SOURCES:sources INCLUDE_DIRS:includeDirs PRIVATE_INCLUDE_DIRS:privateIncludeDirs LINKS:links)
    string(REPLACE ":" ";" pair "${pair}")
    list(GET pair 0 argument)
    list(GET pair 1 field)
    if(ARG_${argument})
      set(${ARG_${argument}} "${${field}}" PARENT_SCOPE)
    endif()
  endforeach()
endfunction()
