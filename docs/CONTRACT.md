# Host platform contract

Shared C++ code in `ReactCommon` needs 14 types and functions that each platform
supplies. Each one is a host point.

- **Declaring header:** shared code includes this header, and never a platform header.
  It includes the bindings header and checks what the platform supplies.
- **Bindings header:** the platform package supplies this file on the same include path.
  Its name is the name of the declaring header with `Bindings`. It puts the symbols in
  `facebook::react::hostplatform::<library>`.

A missing or wrong binding stops the build, and the error names the host point.

## Host points

The last three columns show the `platform/` folder that supplies the implementation.

| Point | Declaring header | The platform supplies | iOS | Android | Fantom |
| --- | --- | --- | --- | --- | --- |
| `view.ViewProps` | `react/renderer/components/view/HostViewProps.h` | The props class of `View`. It derives from `BaseViewProps`. | `cxx` | `android` | `cxx` |
| `view.ViewEventEmitter` | `react/renderer/components/view/HostViewEventEmitter.h` | The event emitter of `View`. It derives from `BaseViewEventEmitter`. | `cxx` | `android` | `cxx` |
| `view.Touch` | `react/renderer/components/view/HostTouch.h` | The touch type. It derives from `BaseTouch`. | `cxx` | `android` | `cxx` |
| `view.ViewTraits` | `react/renderer/components/view/HostViewTraits.h` | `formsStackingContext`, `formsView`, and `isKeyboardFocusable`. Each takes `const ViewProps &` and returns `bool`. | `cxx` | `android` | `cxx` |
| `scrollview.ScrollViewProps` | `react/renderer/components/scrollview/HostScrollViewProps.h` | The props class of `ScrollView`. It derives from `BaseScrollViewProps`. | `cxx` | `android` | `cxx` |
| `text.ParagraphProps` | `react/renderer/components/text/HostParagraphProps.h` | The props class of a paragraph. It derives from `BaseParagraphProps`. | `cxx` | `android` | `cxx` |
| `text.ParagraphState` | `react/renderer/components/text/HostParagraphState.h` | The state of a paragraph. It has `attributedString`, `paragraphAttributes`, and `layoutManager`. | `cxx` | `android` | `cxx` |
| `graphics.Float` | `react/renderer/graphics/HostFloat.h` | The floating-point type of the platform. | `ios` | `android` | `cxx` |
| `graphics.Color` | `react/renderer/graphics/HostColor.h` | The color type, `colorFromComponents`, and `colorComponentsFromColor`. | `ios` | `android` | `cxx` |
| `graphics.PlatformColorParser` | `react/renderer/graphics/HostPlatformColorParser.h` | `parsePlatformColor`. It returns `SharedColor`. | `ios` | `android` | `cxx` |
| `imagemanager.ImageRequestParams` | `react/renderer/imagemanager/HostImageRequestParams.h` | The parameters of an image request. The type is default constructible and equality comparable. | `ios` | `android` | `cxx` |
| `textlayoutmanager.TextLayoutManager` | `react/renderer/textlayoutmanager/HostTextLayoutManager.h` | The text measurement class. A `ContextContainer` constructs it, and `measure` returns `TextMeasurement`. | `ios` | `android` | `cxx` |
| `utils.LowPriorityExecutor` | `react/utils/HostLowPriorityExecutor.h` | `execute`, which runs work with low priority. | `ios` | `android` | `cxx` |
| `runtimeexecutor.SyncUIThread` | `ReactCommon/HostRuntimeExecutorSync.h` | `executeSynchronouslyOnSameThread_CAN_DEADLOCK`. | `ios` | `cxx` | `cxx` |

## Select a platform

A platform is a package with `reactNative.platform` in its `package.json`. The manifest
lists the sources, include folders, and libraries for each `ReactCommon` library.

- CMake: pass `-DRN_HOST_PLATFORM_MANIFEST=<package.json>`.
- CocoaPods: call `prepare_react_native_project!(host_platform: "<name>")` in the Podfile.
  The default is `ios`.

There is no default platform for CMake.

## Change the contract

A value, type, or behavior that differs by platform becomes a host point. A change that
is correct on every platform is a normal change in shared code.

Run `node scripts/host-platform/check-contract.js` to check that every platform binds
every point, and that shared code does not include platform headers.
