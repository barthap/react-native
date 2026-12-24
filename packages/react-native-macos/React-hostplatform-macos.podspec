# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

# The sources of the macOS platform. They use headers of the core pods, so they
# cannot be in React-hostplatform, which the core pods depend on.
Pod::Spec.new do |s|
  s.name                   = "React-hostplatform-macos"
  s.version                = package["version"]
  s.summary                = "macOS sources of the React Native host platform."
  s.homepage               = "https://reactnative.dev/"
  s.license                = package["license"]
  s.author                 = "Meta Platforms, Inc. and its affiliates"
  s.platforms              = { :osx => min_macos_version_supported }
  s.source                 = { :git => "https://github.com/facebook/react-native.git", :tag => "v#{package["version"]}" }
  s.source_files           = "sources/**/*.{h,m,mm,cpp}"

  install_modules_dependencies(s)
  mark_as_react_native_build(s)
end
