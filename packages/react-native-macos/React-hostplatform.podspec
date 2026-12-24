# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name                   = "React-hostplatform"
  s.version                = package["version"]
  s.summary                = "macOS host platform bindings for React Native."
  s.homepage               = "https://reactnative.dev/"
  s.license                = package["license"]
  s.author                 = "Meta Platforms, Inc. and its affiliates"
  s.platforms              = min_supported_versions
  s.source                 = { :git => "https://github.com/facebook/react-native.git", :tag => "v#{package["version"]}" }
  s.source_files           = "hostplatform/**/*.h"
  s.header_mappings_dir    = "hostplatform"
  s.pod_target_xcconfig    = { "CLANG_CXX_LANGUAGE_STANDARD" => rct_cxx_language_standard(),
                               "DEFINES_MODULE" => "YES" }

  s.dependency "React-hostplatform-apple-headers"

  resolve_use_frameworks(s, header_mappings_dir: "hostplatform", module_name: "React_hostplatform")
end
