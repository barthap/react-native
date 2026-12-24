# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "json"

package = JSON.parse(File.read(File.join(__dir__, "..", "package.json")))

# The headers of the code that all Apple platforms share. The core pods get them
# through React-hostplatform, so this pod cannot depend on a core pod.
Pod::Spec.new do |s|
  s.name                   = "React-hostplatform-apple-headers"
  s.version                = package["version"]
  s.summary                = "Headers of the shared Apple platform code of React Native."
  s.homepage               = "https://reactnative.dev/"
  s.license                = package["license"]
  s.author                 = "Meta Platforms, Inc. and its affiliates"
  s.platforms              = min_supported_versions
  s.source                 = { :git => "https://github.com/facebook/react-native.git", :tag => "v#{package["version"]}" }
  s.source_files           = "hostplatform/**/*.h"
  s.header_mappings_dir    = "hostplatform"
end
