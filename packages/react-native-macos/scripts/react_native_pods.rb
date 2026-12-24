# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

# Loads the CocoaPods functions of react-native and selects the macOS platform.
# A macOS Podfile requires this file instead of the one in react-native.

script = "require.resolve('react-native/scripts/react_native_pods.rb', {paths: [process.argv[1]]})"
react_native_pods = IO.popen(["node", "-p", script, __dir__], &:read).strip
raise "react-native-macos: Node cannot resolve react-native" unless $?.success?

# React Native publishes its frameworks for iOS only. The dependencies framework has a
# macOS slice, but its layout is not valid on macOS: codesign rejects it.
ENV["RCT_USE_RN_DEP"] = "0"
ENV["RCT_USE_PREBUILT_RNCORE"] = "0"

require File.realpath(react_native_pods)

ReactNativeHostPlatform.use!(File.expand_path("../package.json", __dir__))
