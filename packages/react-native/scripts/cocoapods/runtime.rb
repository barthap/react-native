# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.


# Set up Bridgeless dependencies
#
# @parameter react_native_path: relative path to react-native
# @parameter apple_path: relative path to the ReactApple folder of the iOS package
def setup_bridgeless!(react_native_path: "../node_modules/react-native", apple_path:, use_hermes: true)
    pod "React-jsitracing", :path => "#{react_native_path}/ReactCommon/hermes/executor/"
    pod "React-runtimescheduler", :path => "#{react_native_path}/ReactCommon/react/renderer/runtimescheduler"
    pod 'React-RuntimeCore', :path => "#{react_native_path}/ReactCommon/react/runtime"
    pod 'React-RuntimeApple', :path => "#{apple_path}/Runtime"
    if use_hermes
        pod 'React-RuntimeHermes', :path => "#{react_native_path}/ReactCommon/react/runtime"
    end
end
