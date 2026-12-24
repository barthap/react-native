# Copyright (c) Meta Platforms, Inc. and affiliates.
#
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.

require 'json'
require 'open3'

# Reads the manifest of the host platform that the Podfile builds for. The path
# is kept in the environment, because podspecs are evaluated separately.
class ReactNativeHostPlatform
    ENV_KEY = 'RN_HOST_PLATFORM_MANIFEST'

    # Selects the platform package `@rn-agnostic/<name>`, as Node resolves it
    # from the react-native package.
    def self.use!(name, react_native_path: File.join(__dir__, "..", ".."))
        package = "@rn-agnostic/#{name}/package.json"
        script = "require.resolve(process.argv[1], {paths: [process.argv[2]]})"
        output, status = Open3.capture2e("node", "-p", script, package, File.realpath(react_native_path))
        raise "RN host platform '#{name}' is not installed: Node cannot resolve #{package}" unless status.success?

        ENV[ENV_KEY] = output.strip
    end

    def self.package_dir
        File.dirname(manifest_path)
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

    def self.manifest_path
        ENV[ENV_KEY] || raise("RN host platform is not set. use_react_native! must select it first.")
    end
    private_class_method :manifest_path

    def self.entry(library)
        platform = JSON.parse(File.read(manifest_path)).dig("reactNative", "platform")
        raise "No reactNative.platform in #{manifest_path}" if platform.nil?

        platform["libraries"].fetch(library, {})
    end
    private_class_method :entry
end
