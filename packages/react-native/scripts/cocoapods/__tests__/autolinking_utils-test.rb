# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "test/unit"
require_relative "../autolinking_utils.rb"

class AutolinkingUtilsTests < Test::Unit::TestCase
    BOTH = {"ios" => {"sourceDir" => "ios"}, "macos" => {"sourceDir" => "macos"}}

    def test_platformConfig_whenTheAppHasBothProjects_followsTheTarget
        assert_equal("ios", AutolinkingUtils.platform_config(BOTH, :ios)["sourceDir"])
        assert_equal("macos", AutolinkingUtils.platform_config(BOTH, :osx)["sourceDir"])
    end

    def test_platformConfig_whenThereIsNoMacOSConfig_usesTheIOSConfig
        assert_equal("ios", AutolinkingUtils.platform_config({"ios" => {"sourceDir" => "ios"}}, :osx)["sourceDir"])
    end

    def test_platformConfig_whenTheTargetHasNoPlatform_usesTheIOSConfig
        assert_equal("ios", AutolinkingUtils.platform_config(BOTH, nil)["sourceDir"])
    end
end
