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

        assert_equal([], ReactNativeHostPlatform.include_dirs("react/renderer/graphics"))
        assert_true(File.exist?(File.join(ReactNativeHostPlatform.base_dir, "hostplatform/react/renderer/graphics/HostPlatformColor.h")))
    end

    def test_iosScrollView_usesThePortableProps
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["react/renderer/components/scrollview/portable"], ReactNativeHostPlatform.include_dirs("react/renderer/components/scrollview"))
        assert_equal(["portable"], ReactNativeHostPlatform.local_include_dirs("react/renderer/components/scrollview"))
    end

    # iOS and macOS compile the same Apple code.
    def test_macosBase_isTheAppleFolderOfTheIosPackage
        ReactNativeHostPlatform.use!('ios')
        ios_base = ReactNativeHostPlatform.base_dir
        ReactNativeHostPlatform.use!(File.expand_path("../../../../react-native-macos/package.json", __dir__))

        assert_equal(ios_base, ReactNativeHostPlatform.base_dir)
    end

    def test_whenThePlatformHasNoBase_baseDirIsNil
        with_platform_package("custom", "custom") do |_, platform|
            ReactNativeHostPlatform.use!(File.join(platform, "package.json"))

            assert_nil(ReactNativeHostPlatform.base_dir)
        end
    end

    def test_whenTheBaseDoesNotExist_raisesWithItsName
        assert_manifest_error(/\.\/NoSuchBase/, {}, base: "./NoSuchBase")
        assert_manifest_error(/no-such-package/, {}, base: "no-such-package/Base")
    end

    # A pod cannot use a path outside its folder in `source_files`, but it can in a search path.
    def test_reactCommonSearchPath_isRelativeToThePod
        pod = File.join(ReactNativeHostPlatform::REACT_COMMON, "..", "..", "react-native-ios", "ReactApple", "Runtime")

        assert_equal("\"$(PODS_TARGET_SRCROOT)/../../../react-native/ReactCommon/react/renderer\"",
            ReactNativeHostPlatform.react_common_search_path(pod, "react/renderer"))
    end

    def test_sourcesAndHeaders_areRelativeToReactCommon
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["react/renderer/components/view/portable/**/*.{m,mm,cpp,h}"], ReactNativeHostPlatform.sources("react/renderer/components/view"))
        assert_equal(["react/renderer/components/view/portable/**/*.h"], ReactNativeHostPlatform.headers("react/renderer/components/view"))
        assert_equal(["portable/**/*.h"], ReactNativeHostPlatform.local_headers("react/renderer/components/view"))
    end

    def test_searchPaths_areQuotedPodTargetPaths
        ReactNativeHostPlatform.use!('ios')

        assert_equal(["\"$(PODS_TARGET_SRCROOT)/react/renderer/components/view/portable\""], ReactNativeHostPlatform.search_paths("react/renderer/components/view"))
        assert_equal(["\"$(PODS_TARGET_SRCROOT)/portable\""], ReactNativeHostPlatform.local_search_paths("react/renderer/components/view"))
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

    def test_whenAppHasThePackage_resolvesItFromTheApp
        with_platform_package("node_modules/@rn-agnostic/custom", "custom") do |root, platform|
            ReactNativeHostPlatform.use!('custom', app_path: File.join(root, "ios"))

            assert_equal(platform, ReactNativeHostPlatform.package_dir)
        end
    end

    def test_whenPlatformIsAManifestPath_usesIt
        with_platform_package("other-name", "custom") do |_, platform|
            ReactNativeHostPlatform.use!(File.join(platform, "package.json"))

            assert_equal(platform, ReactNativeHostPlatform.package_dir)
        end
    end

    def test_whenManifestHasAnUnknownLibrary_raisesWithItsName
        assert_manifest_error(/react\/renderer\/grafics/, {"react/renderer/grafics" => {}})
    end

    def test_whenManifestHasAFolderThatDoesNotExist_raisesWithItsName
        assert_manifest_error(/platform\/custom/, {"react/utils" => {"includeDirs" => ["platform/custom"]}})
    end

    def test_whenSourcesMatchNoFile_raisesWithTheGlob
        assert_manifest_error(/portable\/\*\.swift/, {"react/utils" => {"sources" => ["portable/*.swift"]}})
    end

    # CocoaPods ignores files outside the folder of a pod and does not report it.
    def test_whenSourcesAreOutsideReactNative_raises
        assert_manifest_error(/React-hostplatform/, {"react/utils" => {"sources" => ["../../../../platform/*.cpp"]}})
        assert_manifest_error(/React-hostplatform/, {"react/utils" => {"includeDirs" => ["../../../../platform"]}})
        assert_manifest_error(/React-hostplatform/, {"react/utils" => {"sources" => ["./hostplatform/*.cpp"]}})
    end

    def test_whenBindingsFolderDoesNotExist_raises
        with_platform_package("custom", "custom") do |_, platform|
            FileUtils.rm_r(File.join(platform, "hostplatform"))

            error = assert_raises(RuntimeError) { ReactNativeHostPlatform.use!(File.join(platform, "package.json")) }
            assert_match(/hostplatform/, error.message)
        end
    end

    # The standard Podfile does not name a platform.
    def test_default_isIosForAnIosTarget
        ReactNativeHostPlatform.use_default!
        ReactNativeHostPlatform.check_target!(:ios)

        assert_equal("react-native-ios", File.basename(ReactNativeHostPlatform.package_dir))
    end

    def test_default_keepsAnEarlierSelection
        with_platform_package("custom", "custom") do |_, platform|
            ReactNativeHostPlatform.use!(File.join(platform, "package.json"))
            ReactNativeHostPlatform.use_default!
            ReactNativeHostPlatform.check_target!(:osx)

            assert_equal(platform, ReactNativeHostPlatform.package_dir)
        end
    end

    def test_default_isAnErrorForAnotherTarget
        ReactNativeHostPlatform.use_default!

        error = assert_raises(RuntimeError) { ReactNativeHostPlatform.check_target!(:osx) }
        assert_match(/osx/, error.message)
        assert_match(/host_platform:/, error.message)
    end

    # The macOS Podfile loads this script and does not name a platform.
    def test_macosPackage_isSelectedByItsScript
        load File.expand_path("../../../../react-native-macos/scripts/react_native_pods.rb", __dir__)
        ReactNativeHostPlatform.use_default!
        ReactNativeHostPlatform.check_target!(:osx)

        assert_equal("react-native-macos", File.basename(ReactNativeHostPlatform.package_dir))
        assert_equal(["React-hostplatform", "React-hostplatform-apple", "React-hostplatform-apple-headers", "React-hostplatform-macos"], ReactNativeHostPlatform.pods.keys.sort)
        # The published frameworks of React Native do not work on macOS, so both must be built from source.
        assert_equal("0", ENV["RCT_USE_RN_DEP"])
        assert_equal("0", ENV["RCT_USE_PREBUILT_RNCORE"])
        assert_equal([], ReactNativeHostPlatform.sources("react/renderer/components/view"))
    end

    def test_secondInstall_replacesThePlatform
        load File.expand_path("../../../../react-native-macos/scripts/react_native_pods.rb", __dir__)
        ReactNativeHostPlatform.use!('ios')

        assert_equal("react-native-ios", File.basename(ReactNativeHostPlatform.package_dir))
        assert_equal(["React-hostplatform", "React-hostplatform-apple", "React-hostplatform-apple-headers"], ReactNativeHostPlatform.pods.keys.sort)
        assert_equal(ReactNativeHostPlatform.base_dir, ReactNativeHostPlatform.pods["React-hostplatform-apple"])
    end

    # A platform compiles its own sources in a second pod, which can depend on
    # the pods that depend on React-hostplatform.
    def test_pods_areAllPodspecsOfThePackage
        with_platform_package("custom", "custom") do |_, platform|
            FileUtils.touch(["React-hostplatform", "React-custom-sources"].map { |pod| File.join(platform, "#{pod}.podspec") })
            ReactNativeHostPlatform.use!(File.join(platform, "package.json"))

            assert_equal({"React-custom-sources" => platform, "React-hostplatform" => platform}, ReactNativeHostPlatform.pods)
        end
    end

    def test_pods_withoutTheBindingsPod_raises
        with_platform_package("custom", "custom") do |_, platform|
            ReactNativeHostPlatform.use!(File.join(platform, "package.json"))

            error = assert_raises(RuntimeError) { ReactNativeHostPlatform.pods }
            assert_match(/React-hostplatform\.podspec/, error.message)
        end
    end

    # Package managers link packages, and paths relative to ReactCommon need the real folder.
    def test_manifestPathThroughASymlink_isTheRealPath
        with_platform_package("custom", "custom") do |root, platform|
            File.symlink(platform, File.join(root, "link"))
            ReactNativeHostPlatform.use!(File.join(root, "link/package.json"))

            assert_equal(platform, ReactNativeHostPlatform.package_dir)
        end
    end

    def test_coreFromSource_isTheDefault
        with_core_env(nil, nil) do
            ReactNativeHostPlatform.require_core_from_source!
            assert_equal("0", ENV["RCT_USE_PREBUILT_RNCORE"])
        end
    end

    # The published core is the core of upstream, so it does not have the changes of this fork.
    def test_publishedCore_raises
        with_core_env("1", nil) do
            error = assert_raises(RuntimeError) { ReactNativeHostPlatform.require_core_from_source! }
            assert_match(/RCT_USE_PREBUILT_RNCORE=0/, error.message)
        end
    end

    def test_localCoreTarball_isPermitted
        with_core_env("1", "/tmp/core.tar.gz") do
            ReactNativeHostPlatform.require_core_from_source!
            assert_equal("1", ENV["RCT_USE_PREBUILT_RNCORE"])
        end
    end

    def with_core_env(prebuilt, tarball)
        keys = ["RCT_USE_PREBUILT_RNCORE", "RCT_TESTONLY_RNCORE_TARBALL_PATH"]
        previous = keys.map { |key| ENV[key] }
        keys.zip([prebuilt, tarball]) { |key, value| ENV[key] = value }
        yield
    ensure
        keys.zip(previous) { |key, value| ENV[key] = value }
    end

    def with_platform_package(folder, name, libraries = {}, base: nil)
        Dir.mktmpdir do |tmp|
            root = File.realpath(tmp)
            platform = File.join(root, folder)
            FileUtils.mkdir_p([File.join(platform, "hostplatform"), File.join(root, "ios")])
            File.write(File.join(platform, "package.json"), JSON.generate({
                "name" => "@rn-agnostic/#{name}",
                "reactNative" => {"platform" => {"name" => name, "hostPlatform" => "./hostplatform", "base" => base, "libraries" => libraries}.compact},
            }))
            yield root, platform
        end
    end

    def assert_manifest_error(pattern, libraries, base: nil)
        with_platform_package("custom", "custom", libraries, base: base) do |_, platform|
            error = assert_raises(RuntimeError) { ReactNativeHostPlatform.use!(File.join(platform, "package.json")) }
            assert_match(pattern, error.message)
        end
    end

    def test_whenPackageIsBehindASymlink_resolvesIt
        Dir.mktmpdir do |tmp|
            root = File.realpath(tmp)
            store = File.join(root, "node_modules/.pnpm")
            react_native = File.join(store, "react-native@1/node_modules/react-native")
            platform = File.join(store, "ios@1/node_modules/@rn-agnostic/ios")
            FileUtils.mkdir_p([react_native, File.join(platform, "hostplatform"), File.join(store, "react-native@1/node_modules/@rn-agnostic")])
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
