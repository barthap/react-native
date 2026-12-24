# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require "test/unit"
require "fileutils"
require "json"
require "tmpdir"
require_relative "../host_platform.rb"

class HostPlatformTest < Test::Unit::TestCase
    def setup
        @previous = ENV['RN_HOST_PLATFORM_MANIFEST']
        ENV.delete('RN_HOST_PLATFORM_MANIFEST')
    end

    def teardown
        ENV['RN_HOST_PLATFORM_MANIFEST'] = @previous
    end

    def test_iosGraphics_usesTheIosFolder
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["react/renderer/graphics/platform/ios"], ReactNativeHostPlatform.include_dirs("react/renderer/graphics"))
        assert_equal(["platform/ios"], ReactNativeHostPlatform.local_include_dirs("react/renderer/graphics"))
        assert_equal(["platform/ios/**/*.{m,mm,cpp,h}"], ReactNativeHostPlatform.local_sources("react/renderer/graphics"))
    end

    def test_iosScrollView_keepsPortableBeforeIos
        ReactNativeHostPlatform.use!('ios')

        assert_equal([
            "react/renderer/components/scrollview/platform/cxx",
            "react/renderer/components/scrollview/platform/ios",
        ], ReactNativeHostPlatform.include_dirs("react/renderer/components/scrollview"))
    end

    def test_sourcesAndHeaders_areRelativeToReactCommon
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["react/renderer/components/view/platform/cxx/**/*.{m,mm,cpp,h}"], ReactNativeHostPlatform.sources("react/renderer/components/view"))
        assert_equal(["react/renderer/components/view/platform/cxx/**/*.h"], ReactNativeHostPlatform.headers("react/renderer/components/view"))
        assert_equal(["platform/cxx/**/*.h"], ReactNativeHostPlatform.local_headers("react/renderer/components/view"))
    end

    def test_searchPaths_areQuotedPodTargetPaths
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["\"$(PODS_TARGET_SRCROOT)/react/utils/platform/ios\""], ReactNativeHostPlatform.search_paths("react/utils"))
        assert_equal(["\"$(PODS_TARGET_SRCROOT)/platform/ios\""], ReactNativeHostPlatform.local_search_paths("react/utils"))
    end

    def test_selected_tellsIfAPlatformIsSet
        assert_false(ReactNativeHostPlatform.selected?)
        ReactNativeHostPlatform.use!('ios')
        assert_true(ReactNativeHostPlatform.selected?)
    end

    def test_libraryWithoutEntry_returnsEmptyLists
        ReactNativeHostPlatform.use!('ios')

        assert_equal([], ReactNativeHostPlatform.include_dirs("react/debug"))
        assert_equal([], ReactNativeHostPlatform.local_sources("react/debug"))
    end

    def test_whenNoPlatformIsSet_raises
        error = assert_raises(RuntimeError) { ReactNativeHostPlatform.include_dirs("react/renderer/graphics") }
        assert_match(/RN host platform is not set/, error.message)
    end

    def test_whenPlatformIsUnknown_raisesWithItsName
        error = assert_raises(RuntimeError) { ReactNativeHostPlatform.use!('foo') }
        assert_match(/foo/, error.message)
    end

    def test_whenPackageIsBehindASymlink_resolvesIt
        Dir.mktmpdir do |tmp|
            root = File.realpath(tmp)
            store = File.join(root, "node_modules/.pnpm")
            react_native = File.join(store, "react-native@1/node_modules/react-native")
            platform = File.join(store, "ios@1/node_modules/@rn-agnostic/ios")
            FileUtils.mkdir_p([react_native, platform, File.join(store, "react-native@1/node_modules/@rn-agnostic")])
            File.write(File.join(react_native, "package.json"), '{"name":"react-native"}')
            File.write(File.join(platform, "package.json"), JSON.generate({
                "name" => "@rn-agnostic/ios",
                "reactNative" => {"platform" => {"name" => "ios", "hostPlatform" => "./hostplatform", "libraries" => {}}},
            }))
            File.symlink(platform, File.join(store, "react-native@1/node_modules/@rn-agnostic/ios"))
            File.symlink(react_native, File.join(root, "node_modules/react-native"))

            ReactNativeHostPlatform.use!('ios', react_native_path: File.join(root, "node_modules/react-native"))

            assert_equal(platform, ReactNativeHostPlatform.package_dir)
        end
    end
end
