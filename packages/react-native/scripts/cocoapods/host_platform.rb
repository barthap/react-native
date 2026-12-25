# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require 'json'
require 'pathname'

# Reads the manifest of the host platform that the Podfile builds for. The path
# is kept in the environment, because podspecs are evaluated separately.
class ReactNativeHostPlatform
    ENV_KEY = 'RN_HOST_PLATFORM_MANIFEST'

    REACT_COMMON = File.expand_path("../../ReactCommon", __dir__)

    # Selects a platform. `platform` is the path of the platform's package.json,
    # or the name of a package `@rn-agnostic/<name>`. Node resolves a name from
    # the app, and then from the react-native package.
    def self.use!(platform, app_path: nil, react_native_path: File.join(__dir__, "..", ".."))
        if File.basename(platform) == "package.json"
            raise "RN host platform manifest does not exist: #{File.expand_path(platform)}" unless File.file?(platform)
            manifest = File.realpath(platform)
        else
            manifest = resolve(platform, [app_path, react_native_path].compact)
        end
        validate!(manifest)

        ENV[ENV_KEY] = manifest
        @is_default = false
    end

    # Selects iOS, unless a platform is selected. Standard Podfiles do not name a
    # platform, so check_target! must verify the choice.
    def self.use_default!
        return if selected?

        use!('ios')
        @is_default = true
    end

    # Raises if iOS was selected by default for a target that is not iOS.
    def self.check_target!(target_platform)
        return if !@is_default || target_platform.nil? || target_platform == :ios

        raise "No RN host platform is set for the '#{target_platform}' target. " \
            "Call prepare_react_native_project!(host_platform: '<name>') in the Podfile."
    end

    # Maven has only the core of upstream, which does not match the platform code of this
    # fork. A precompiled core must come from a local tarball.
    def self.require_core_from_source!
        return if ENV['RCT_TESTONLY_RNCORE_TARBALL_PATH']

        if ENV['RCT_USE_PREBUILT_RNCORE'] == '1'
            raise "This fork of React Native has no published core. Build it from source: set RCT_USE_PREBUILT_RNCORE=0. " \
                "In an Expo app, set ios.buildReactNativeFromSource in the expo-build-properties plugin."
        end
        ENV['RCT_USE_PREBUILT_RNCORE'] = '0'
    end

    def self.selected?
        !ENV[ENV_KEY].nil?
    end

    def self.package_dir
        File.dirname(manifest_path)
    end

    # The folder with code that this platform shares with other platforms, or nil.
    def self.base_dir
        resolve_base(manifest_path)
    end

    # The pods in the platform package and in its base folder, each with the folder of its podspec.
    def self.pods
        pods = [package_dir, base_dir].compact.flat_map do |dir|
            Dir.glob("*.podspec", base: dir).sort.map { |file| [File.basename(file, ".podspec"), dir] }
        end.to_h
        # use_react_native! installs this pod, for iOS and for macOS.
        pods.delete("React-Core")
        raise "No React-hostplatform.podspec in #{package_dir}" unless pods["React-hostplatform"] == package_dir

        pods
    end

    # Header search path for a folder of ReactCommon, for a pod outside react-native.
    def self.react_common_search_path(pod_dir, folder = "")
        path = Pathname.new(File.join(REACT_COMMON, folder)).cleanpath
        "\"$(PODS_TARGET_SRCROOT)/#{path.relative_path_from(Pathname.new(pod_dir).cleanpath)}\""
    end

    # Header folders of a library, relative to ReactCommon.
    def self.include_dirs(library)
        local_include_dirs(library).map { |dir| File.join(library, dir) }
    end

    # Header folders of a library, relative to the library.
    def self.local_include_dirs(library)
        entry(library).fetch("includeDirs", [])
    end

    # Source globs of a library, relative to the library.
    def self.local_sources(library)
        entry(library).fetch("sources", [])
    end

    # Source globs of a library, relative to ReactCommon.
    def self.sources(library)
        local_sources(library).map { |glob| File.join(library, glob) }
    end

    # Header globs of a library, relative to the library.
    def self.local_headers(library)
        local_include_dirs(library).map { |dir| File.join(dir, "**/*.h") }
    end

    # Header globs of a library, relative to ReactCommon.
    def self.headers(library)
        local_headers(library).map { |glob| File.join(library, glob) }
    end

    # Header search paths for a podspec that is in ReactCommon.
    def self.search_paths(library)
        include_dirs(library).map { |dir| "\"$(PODS_TARGET_SRCROOT)/#{dir}\"" }
    end

    # Header search paths for a podspec that is in the folder of the library.
    def self.local_search_paths(library)
        local_include_dirs(library).map { |dir| "\"$(PODS_TARGET_SRCROOT)/#{dir}\"" }
    end

    def self.manifest_path
        ENV[ENV_KEY] || raise("RN host platform is not set. use_react_native! must select it first.")
    end
    private_class_method :manifest_path

    def self.resolve(name, paths)
        package = "@rn-agnostic/#{name}"
        resolve_package(package, paths) ||
            raise("RN host platform '#{name}' is not installed: Node cannot resolve #{package}/package.json")
    end
    private_class_method :resolve

    # Path of the package.json of a package, or nil.
    def self.resolve_package(package, paths)
        script = "require.resolve(process.argv[1], {paths: process.argv.slice(2)})"
        output = IO.popen(["node", "-p", script, "#{package}/package.json", *paths.map { |path| File.realpath(path) }], err: File::NULL, &:read)
        output.strip if $?.success?
    end
    private_class_method :resolve_package

    # `base` is a folder in the platform package (`./<folder>`) or in another package (`<package>/<folder>`).
    def self.resolve_base(manifest)
        base = read(manifest)["base"]
        return if base.nil?

        root = File.dirname(manifest)
        if base.start_with?("./")
            dir = File.expand_path(base, root)
        else
            name, folder = base.match(%r{\A((?:@[^/]+/)?[^/]+)/(.+)\z})&.captures
            package = resolve_package(name, [root, File.join(__dir__, "..", "..")])
            raise "Node cannot resolve the base '#{base}' in #{manifest}" if package.nil?

            dir = File.join(File.dirname(package), folder)
        end
        raise "The base '#{base}' in #{manifest} does not exist: #{dir}" unless Dir.exist?(dir)

        dir
    end
    private_class_method :resolve_base

    # CocoaPods ignores globs that match no file, so errors must be found here.
    def self.validate!(manifest)
        platform = read(manifest)
        resolve_base(manifest)
        bindings = File.expand_path(platform["hostPlatform"], File.dirname(manifest))
        raise "The bindings folder of the RN host platform does not exist: #{bindings}" unless Dir.exist?(bindings)

        platform["libraries"].each do |library, entry|
            folder = File.join(REACT_COMMON, library)
            raise "Unknown library '#{library}' in #{manifest}" unless Dir.exist?(folder)

            sources = entry.fetch("sources", [])
            include_dirs = entry.fetch("includeDirs", [])
            (sources + include_dirs).each do |path|
                in_library = !path.start_with?("./") && !Pathname.new(path).absolute? && !Pathname.new(path).cleanpath.to_s.start_with?("..")
                next if in_library

                raise "'#{path}' of #{library} in #{manifest} is outside the library. CocoaPods cannot use it. " \
                    "Put headers in the React-hostplatform pod and sources in another pod of the platform package."
            end
            include_dirs.each do |dir|
                raise "'#{dir}' of #{library} in #{manifest} does not exist" unless Dir.exist?(File.join(folder, dir))
            end
            sources.each do |glob|
                raise "'#{glob}' of #{library} in #{manifest} matches no file" if Dir.glob(glob, base: folder).empty?
            end
        end
    end
    private_class_method :validate!

    def self.read(manifest)
        platform = JSON.parse(File.read(manifest)).dig("reactNative", "platform")
        raise "No reactNative.platform in #{manifest}" if platform.nil?

        platform
    end
    private_class_method :read

    def self.entry(library)
        read(manifest_path)["libraries"].fetch(library, {})
    end
    private_class_method :entry
end
