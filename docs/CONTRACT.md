# Host platform contract

Shared C++ code in `ReactCommon` needs 15 types and functions that each platform
supplies. Each one is a host point.

- **Declaring header:** shared code includes this header, and never a platform header.
  It includes the bindings header and checks what the platform supplies.
- **Bindings header:** the platform package supplies this file on the same include path.
  Its name is the name of the declaring header with `Bindings`. It puts the symbols in
  `facebook::react::hostplatform::<library>`.

Shared code uses the symbols from the bindings. A platform does not need the older header
and type names, such as `HostPlatformViewProps.h` or `Float.h`. Third-party code can
include those headers, so a platform that wants to support it must supply them too.

A missing binding file, a missing symbol, or a symbol of the wrong type stops the build,
and the error names the host point.

## Host points

The last four columns show where the implementation is. `portable` means the folder
`portable/` of the library in `ReactCommon`. `Apple` means `ReactApple/` in the iOS package,
which iOS and macOS share. `package` means the platform package, and `bindings` means the
bindings header itself.

| Point | Declaring header | The platform supplies | iOS | macOS | Android | Fantom |
| --- | --- | --- | --- | --- | --- | --- |
| `view.ViewProps` | `react/renderer/components/view/HostViewProps.h` | The props class of `View`. It derives from `BaseViewProps`. | `portable` | package | package | `portable` |
| `view.ViewEventEmitter` | `react/renderer/components/view/HostViewEventEmitter.h` | The event emitter of `View`. It derives from `BaseViewEventEmitter`. | `portable` | package | package | `portable` |
| `view.Touch` | `react/renderer/components/view/HostTouch.h` | The touch type. It derives from `BaseTouch`. `setTouchPayload(jsi::Runtime &, jsi::Object &, const Touch &)` adds the fields that only this platform has to the event payload. | `portable` | package | package | `portable` |
| `view.ViewTraits` | `react/renderer/components/view/HostViewTraits.h` | `formsStackingContext`, `formsView`, and `isKeyboardFocusable`. Each takes `const ViewProps &` and returns `bool`. | `portable` | package | package | `portable` |
| `scrollview.ScrollViewProps` | `react/renderer/components/scrollview/HostScrollViewProps.h` | The props class of `ScrollView`. It derives from `BaseScrollViewProps`. | `portable` | `portable` | package | `portable` |
| `text.ParagraphProps` | `react/renderer/components/text/HostParagraphProps.h` | The props class of a paragraph. It derives from `BaseParagraphProps`. | `portable` | `portable` | package | `portable` |
| `text.ParagraphState` | `react/renderer/components/text/HostParagraphState.h` | The state of a paragraph. It has `attributedString`, `paragraphAttributes`, and `layoutManager`. | `portable` | `portable` | package | `portable` |
| `graphics.Float` | `react/renderer/graphics/HostFloat.h` | The floating-point type of the platform. | Apple | Apple | package | `portable` |
| `graphics.Color` | `react/renderer/graphics/HostColor.h` | `Color`, `UndefinedColor`, and the color functions. See below. | Apple | Apple | package | `portable` |
| `graphics.DefaultTextColor` | `react/renderer/graphics/HostDefaultTextColor.h` | `defaultForegroundTextColor()`, the text color when the app does not set one. It returns `SharedColor`. | bindings | bindings | bindings | bindings |
| `graphics.PlatformColorParser` | `react/renderer/graphics/HostPlatformColorParser.h` | `parsePlatformColor`. It returns `SharedColor`. | Apple | Apple | package | `portable` |
| `imagemanager.ImageRequestParams` | `react/renderer/imagemanager/HostImageRequestParams.h` | The parameters of an image request. The type is default constructible and equality comparable. | Apple | Apple | package | `portable` |
| `textlayoutmanager.TextLayoutManager` | `react/renderer/textlayoutmanager/HostTextLayoutManager.h` | The text measurement class. A `ContextContainer` constructs it, and `measure` returns `TextMeasurement`. | Apple | Apple | package | `portable` |
| `utils.LowPriorityExecutor` | `react/utils/HostLowPriorityExecutor.h` | `execute`, which runs work with low priority. | Apple | Apple | package | `portable` |
| `runtimeexecutor.SyncUIThread` | `ReactCommon/HostRuntimeExecutorSync.h` | `executeSynchronouslyOnSameThread_CAN_DEADLOCK`. | Apple | Apple | `portable` | `portable` |

`graphics.Color` needs these symbols:

- `Color`: a regular type that converts to `int32_t` and has `std::hash`.
- `UndefinedColor`: the value of a color that is not set.
- `hostPlatformColorFromRGBA(uint8_t r, uint8_t g, uint8_t b, uint8_t a)` returns `Color`.
- `hostPlatformColorFromComponents(ColorComponents)` returns `Color`.
- `colorComponentsFromHostPlatformColor(Color)` returns `ColorComponents`.
- `alphaFromHostPlatformColor`, `redFromHostPlatformColor`, `greenFromHostPlatformColor`,
  and `blueFromHostPlatformColor` take a `Color` and return `float`, from 0 to 255.
- `hostPlatformColorIsColorMeaningful(Color)` returns `bool`.

## Write a platform package

A platform is a package with `reactNative.platform` in its `package.json`:

```json
{
  "reactNative": {
    "platform": {
      "name": "example",
      "hostPlatform": "./hostplatform",
      "libraries": {
        "react/renderer/graphics": {
          "sources": ["portable/**/*.cpp"],
          "includeDirs": ["portable"]
        }
      }
    }
  }
}
```

- `hostPlatform` is the folder with the bindings headers, relative to the package.
- `base` is optional. It is a folder with code that several platforms share, as `./<folder>` or
  `<package>/<folder>`. CocoaPods installs every podspec in it. CMake ignores it.
- `libraries` selects the files that a platform adds to a library. A key is a folder of
  `ReactCommon`. A path that starts with `./` is relative to the package, and other paths are
  relative to the library. Libraries without an entry have no platform files. An unknown key,
  a missing folder, and a glob without a match are errors.
- Shared code finds the headers in `hostPlatform` without an entry in `includeDirs`.
- `links` and `privateIncludeDirs` are for CMake only. CocoaPods ignores them.

A platform for CocoaPods also needs:

- `React-hostplatform.podspec`, which supplies the headers in `hostPlatform`. Headers of the
  platform itself go there too, because each core pod can include them.
- Another podspec in the same folder, if the platform compiles its own sources. CocoaPods
  cannot compile files outside `ReactCommon` through the manifest, so a path with `./` is an
  error there. This pod can depend on
  core pods such as `React-Fabric`; `React-hostplatform` cannot. `use_react_native!` installs
  every podspec in the package folder, except `React-Core`, which it always installs.

The base of iOS and macOS is `ReactApple/` in the iOS package:

- `hostplatform/`: the code that implements host points. `React-hostplatform-apple-headers` has
  the headers and `React-hostplatform-apple` has the sources. The core pods need the headers,
  and the sources need the core pods, so one pod would be a dependency cycle.
- `Runtime/`, `NativeModule/`, `ImageManager/`: the pods `React-RuntimeApple`,
  `React-NativeModulesApple`, and `React-ImageManager`.
- `tvos/`: files for tvOS. No build uses them.

`use_react_native!` always installs the last three pods, so an Apple platform needs this base.

`ReactCommon` has no platform code, except the test modules in `react/nativemodule/samples` and
the test folders `iostests` and `test_utils/ios`. A test checks this.

The platform packages also have the runtime of the platform:

- `packages/react-native-android/ReactAndroid`: the Gradle project. Its Gradle path is still
  `:packages:react-native:ReactAndroid`, because apps and libraries use that path.
- `packages/react-native-ios`: `React/`, `ReactApple/`, `React-Core.podspec`, and the native
  files of `Libraries/`. The JavaScript files of `Libraries/` stay in `react-native`.
- `react-native/ReactAndroid` has only the files that apps and libraries read: `cmake-utils` and
  a `gradle.properties` with the version. The release script writes the version in both files.

A library that uses the include folder `react-native/ReactAndroid/src/main/jni` must take the
headers from the prefab package `ReactAndroid`.

When you merge upstream, use `git -c merge.directoryRenames=true merge`. Then Git moves new
upstream files into the platform packages. Without it, each new file is a conflict.

Limits of this layout:

- The core pods and `React-hostplatform-apple` use symbols of each other, so the app must link
  them statically. Static frameworks work. Dynamic frameworks do not work.
- `Package.swift` and the scripts in `scripts/ios-prebuild` and `scripts/swiftpm` still expect
  the old Apple folders. Build the core from source (`RCT_USE_PREBUILT_RNCORE=0`).

## JavaScript modules

`react-native` has no `.ios.js`, `.android.js`, or `.macos.js` file. Shared code imports
`@rn-agnostic/hostplatform/<Module>`, and a Metro resolver finds the module of the platform:

1. `js/<Module>.js` in the package of the platform. `js` in the manifest is this folder.
2. The same file in the platform that `extends` in the manifest names. macOS extends iOS.
3. `react-native/hostplatform/unavailable/<Module>.js`, for an optional module.

If no file exists, the bundle fails, and the error names the platform and the module.

- Required modules: `BackHandler`, `BaseViewConfig`, `Image`, `Platform`,
  `PlatformColorValueTypes`, `PlatformTraits`, `RCTAlertManager`, `RCTNetworking`,
  `ReactDevToolsSettingsManager`, `TextInputCommands`, `legacySendAccessibilityEvent`.
- Optional modules: `DrawerLayoutAndroid`, `PlatformColorValueTypesIOS`,
  `PlatformColorValueTypesMacOS`, `ProgressBarAndroid`, `Settings`, `ToastAndroid`.

The contract of a required module is the `.js.flow` file next to the shared module, for example
`Libraries/Utilities/Platform.js.flow`. Flow compares the iOS and Android modules with it in
`scripts/host-platform/js-contract.js`. Flow does not check the macOS modules.

A platform module imports a file of the core as `@rn-agnostic/core/<path>`. App code must not use
this path. A platform package with its own copy of the shared JavaScript names the folder of the
copy in the manifest field `core`, and then the path leads to that copy. There, `<path>.<platform>.js`
wins over `<path>.js`. The RFC uses the name `react-native/hostplatform/<Module>`. The published Babel preset
shows a warning for each import from `react-native/`, so this fork uses another name.

Use the resolver in `metro.config.js`:

```js
const {withHostPlatforms} = require('react-native/scripts/host-platform/metro');

module.exports = withHostPlatforms(config, {
  platforms: {macos: 'react-native-macos'},
});
```

iOS and Android need no entry in `platforms`. A platform without an entry, for example `web`, cannot
import a file of `react-native` that uses a platform module.

A platform that replaces `Alert`, such as Windows, does not need `RCTAlertManager`, if `react-native`
leads to the package of that platform. An app that builds
Hermes from source must set `react { hermesCommand = ... }` in Gradle, because the published Gradle
plugin looks for the compiler in `react-native/ReactAndroid`.

`check-contract.js` fails if iOS, Android, or macOS loses one of its own optional modules.

 Jest always uses the iOS modules, and it needs the
`jest-preset` package of this repository. `pack-preview.sh` packs it. A platform that runs its own
Jest tests maps `@rn-agnostic/hostplatform/*` to its `js` folder, and then to
`react-native/hostplatform/unavailable`.

`PlatformTraits` says what a platform does, for example `nativeEventEmitterNeedsModule`. Use it in
shared code instead of a list of platform names. A platform must export every trait. Nothing
reports a missing trait of a platform outside this repository: its value is `undefined`.

Many `Platform.OS` checks in shared JavaScript are not host points yet.

## Select a platform

- CMake: pass `-DRN_HOST_PLATFORM_MANIFEST=<package.json>`. There is no default.
- CocoaPods: call `prepare_react_native_project!(host_platform: "<platform>")` in the
  Podfile. The value is the `<name>` of a package `@rn-agnostic/<name>`, or the path of the
  platform's `package.json`. Without it, an iOS target gets the iOS platform, and another
  target is an error.

An app must build the core from source, because the published core is the core of upstream:

- Android: add `includeBuild("../node_modules/react-native")` with the dependency
  substitutions from `packages/react-native/settings.gradle.kts`. Without it, Gradle uses the
  published core and gives no error.
- CocoaPods: this is the default. `RCT_USE_PREBUILT_RNCORE=1` is an error.
- Expo: set `buildReactNativeFromSource` for Android and iOS in the `expo-build-properties` plugin.

## Change the contract

A value, type, or behavior that differs by platform becomes a host point. A change that
is correct on every platform is a normal change in shared code.

Run `node scripts/host-platform/check-contract.js` to check that every platform binds
every point, and that shared code does not include platform headers or select a platform
with `TARGET_OS_*`. To check a platform that is not in this repository also, pass the path of
its `package.json`.
