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

The last four columns show the `platform/` folder that supplies the implementation. `package`
means the platform package, and `bindings` means the bindings header itself.

| Point | Declaring header | The platform supplies | iOS | macOS | Android | Fantom |
| --- | --- | --- | --- | --- | --- | --- |
| `view.ViewProps` | `react/renderer/components/view/HostViewProps.h` | The props class of `View`. It derives from `BaseViewProps`. | `cxx` | package | `android` | `cxx` |
| `view.ViewEventEmitter` | `react/renderer/components/view/HostViewEventEmitter.h` | The event emitter of `View`. It derives from `BaseViewEventEmitter`. | `cxx` | package | `android` | `cxx` |
| `view.Touch` | `react/renderer/components/view/HostTouch.h` | The touch type. It derives from `BaseTouch`. `setTouchPayload(jsi::Runtime &, jsi::Object &, const Touch &)` adds the fields that only this platform has to the event payload. | `cxx` | package | `android` | `cxx` |
| `view.ViewTraits` | `react/renderer/components/view/HostViewTraits.h` | `formsStackingContext`, `formsView`, and `isKeyboardFocusable`. Each takes `const ViewProps &` and returns `bool`. | `cxx` | package | `android` | `cxx` |
| `scrollview.ScrollViewProps` | `react/renderer/components/scrollview/HostScrollViewProps.h` | The props class of `ScrollView`. It derives from `BaseScrollViewProps`. | `cxx` | `cxx` | `android` | `cxx` |
| `text.ParagraphProps` | `react/renderer/components/text/HostParagraphProps.h` | The props class of a paragraph. It derives from `BaseParagraphProps`. | `cxx` | `cxx` | `android` | `cxx` |
| `text.ParagraphState` | `react/renderer/components/text/HostParagraphState.h` | The state of a paragraph. It has `attributedString`, `paragraphAttributes`, and `layoutManager`. | `cxx` | `cxx` | `android` | `cxx` |
| `graphics.Float` | `react/renderer/graphics/HostFloat.h` | The floating-point type of the platform. | `ios` | `ios` | `android` | `cxx` |
| `graphics.Color` | `react/renderer/graphics/HostColor.h` | `Color`, `UndefinedColor`, and the color functions. See below. | `ios` | `ios` | `android` | `cxx` |
| `graphics.DefaultTextColor` | `react/renderer/graphics/HostDefaultTextColor.h` | `defaultForegroundTextColor()`, the text color when the app does not set one. It returns `SharedColor`. | bindings | bindings | bindings | bindings |
| `graphics.PlatformColorParser` | `react/renderer/graphics/HostPlatformColorParser.h` | `parsePlatformColor`. It returns `SharedColor`. | `ios` | `ios` | `android` | `cxx` |
| `imagemanager.ImageRequestParams` | `react/renderer/imagemanager/HostImageRequestParams.h` | The parameters of an image request. The type is default constructible and equality comparable. | `ios` | `ios` | `android` | `cxx` |
| `textlayoutmanager.TextLayoutManager` | `react/renderer/textlayoutmanager/HostTextLayoutManager.h` | The text measurement class. A `ContextContainer` constructs it, and `measure` returns `TextMeasurement`. | `ios` | `ios` | `android` | `cxx` |
| `utils.LowPriorityExecutor` | `react/utils/HostLowPriorityExecutor.h` | `execute`, which runs work with low priority. | `ios` | `ios` | `android` | `cxx` |
| `runtimeexecutor.SyncUIThread` | `ReactCommon/HostRuntimeExecutorSync.h` | `executeSynchronouslyOnSameThread_CAN_DEADLOCK`. | `ios` | `ios` | `cxx` | `cxx` |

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
          "sources": ["platform/cxx/**/*.cpp"],
          "includeDirs": ["platform/cxx"]
        }
      }
    }
  }
}
```

- `hostPlatform` is the folder with the bindings headers, relative to the package.
- `libraries` selects files that are in `ReactCommon`. A key is a folder of `ReactCommon`,
  and the paths are relative to that folder. Libraries without an entry have no platform
  files. An unknown key, a missing folder, and a glob without a match are errors.
- `links` and `privateIncludeDirs` are for CMake only. CocoaPods ignores them.

A platform for CocoaPods also needs:

- `React-hostplatform.podspec`, which supplies the headers in `hostPlatform`. Headers of the
  platform itself go there too, because each core pod can include them.
- Another podspec in the same folder, if the platform compiles its own sources. CocoaPods
  cannot compile files outside `ReactCommon` through the manifest. This pod can depend on
  core pods such as `React-Fabric`; `React-hostplatform` cannot. `use_react_native!` installs
  every podspec in the package folder.

CocoaPods always compiles the iOS files of `React-ImageManager`, `React-RuntimeApple`, and
`React-NativeModulesApple`. A platform cannot replace them through the manifest.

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
