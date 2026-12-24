# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "json"

package = JSON.parse(File.read(File.join(__dir__, "..", "package.json")))

# The sources of the code that all Apple platforms share. They use headers of the
# core pods, and the core pods use their symbols, so the app must link statically.
Pod::Spec.new do |s|
  s.name                   = "React-hostplatform-apple"
  s.version                = package["version"]
  s.summary                = "Shared Apple platform code of React Native."
  s.homepage               = "https://reactnative.dev/"
  s.license                = package["license"]
  s.author                 = "Meta Platforms, Inc. and its affiliates"
  s.platforms              = min_supported_versions
  s.source                 = { :git => "https://github.com/facebook/react-native.git", :tag => "v#{package["version"]}" }
  s.source_files           = "hostplatform/**/*.{m,mm,cpp}"
  # No build uses this file. macOS compiles IOSSwitchShadowNode.mm too.
  s.exclude_files          = "hostplatform/react/renderer/components/switch/MacOSSwitchShadowNode.mm"

  s.dependency "React-hostplatform-apple-headers"
  s.dependency "React-FabricComponents"
  s.dependency "React-runtimeexecutor"
  s.dependency "React-utils"

  install_modules_dependencies(s)
  mark_as_react_native_build(s)
end
