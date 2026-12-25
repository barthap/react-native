/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 */

// Flow compares the JavaScript modules of iOS and Android with the contract,
// which is the `.js.flow` file next to the shared module. Nothing runs this file.

import * as BackHandlerAndroid from '../../packages/react-native-android/js/BackHandler';
import * as BaseViewConfigAndroid from '../../packages/react-native-android/js/BaseViewConfig';
import * as ImageAndroid from '../../packages/react-native-android/js/Image';
import * as LegacySendAccessibilityEventAndroid from '../../packages/react-native-android/js/legacySendAccessibilityEvent';
import * as PlatformAndroid from '../../packages/react-native-android/js/Platform';
import * as PlatformColorValueTypesAndroid from '../../packages/react-native-android/js/PlatformColorValueTypes';
import * as PlatformTraitsAndroid from '../../packages/react-native-android/js/PlatformTraits';
import * as RCTAlertManagerAndroid from '../../packages/react-native-android/js/RCTAlertManager';
import * as RCTNetworkingAndroid from '../../packages/react-native-android/js/RCTNetworking';
import * as ReactDevToolsSettingsManagerAndroid from '../../packages/react-native-android/js/ReactDevToolsSettingsManager';
import * as TextInputCommandsAndroid from '../../packages/react-native-android/js/TextInputCommands';
import * as BackHandlerIOS from '../../packages/react-native-ios/js/BackHandler';
import * as BaseViewConfigIOS from '../../packages/react-native-ios/js/BaseViewConfig';
import * as ImageIOS from '../../packages/react-native-ios/js/Image';
import * as LegacySendAccessibilityEventIOS from '../../packages/react-native-ios/js/legacySendAccessibilityEvent';
import * as PlatformIOS from '../../packages/react-native-ios/js/Platform';
import * as PlatformColorValueTypesIOS from '../../packages/react-native-ios/js/PlatformColorValueTypes';
import * as PlatformTraitsIOS from '../../packages/react-native-ios/js/PlatformTraits';
import * as RCTAlertManagerIOS from '../../packages/react-native-ios/js/RCTAlertManager';
import * as RCTNetworkingIOS from '../../packages/react-native-ios/js/RCTNetworking';
import * as ReactDevToolsSettingsManagerIOS from '../../packages/react-native-ios/js/ReactDevToolsSettingsManager';
import * as TextInputCommandsIOS from '../../packages/react-native-ios/js/TextInputCommands';
import * as RCTAlertManager from '../../packages/react-native/Libraries/Alert/RCTAlertManager';
import * as LegacySendAccessibilityEvent from '../../packages/react-native/Libraries/Components/AccessibilityInfo/legacySendAccessibilityEvent';
import * as TextInputCommands from '../../packages/react-native/Libraries/Components/TextInput/TextInputCommands';
import * as Image from '../../packages/react-native/Libraries/Image/Image';
import * as BaseViewConfig from '../../packages/react-native/Libraries/NativeComponent/BaseViewConfig';
import * as RCTNetworking from '../../packages/react-native/Libraries/Network/RCTNetworking';
import * as PlatformColorValueTypes from '../../packages/react-native/Libraries/StyleSheet/PlatformColorValueTypes';
import * as BackHandler from '../../packages/react-native/Libraries/Utilities/BackHandler';
import * as Platform from '../../packages/react-native/Libraries/Utilities/Platform';
import * as PlatformTraits from '../../packages/react-native/Libraries/Utilities/PlatformTraits';
import * as ReactDevToolsSettingsManager from '../../packages/react-native/src/private/devsupport/rndevtools/ReactDevToolsSettingsManager';

RCTAlertManagerAndroid as typeof RCTAlertManager;
RCTAlertManagerIOS as typeof RCTAlertManager;
LegacySendAccessibilityEventAndroid as typeof LegacySendAccessibilityEvent;
LegacySendAccessibilityEventIOS as typeof LegacySendAccessibilityEvent;
ImageAndroid as typeof Image;
ImageIOS as typeof Image;
BaseViewConfigAndroid as typeof BaseViewConfig;
BaseViewConfigIOS as typeof BaseViewConfig;
RCTNetworkingAndroid as typeof RCTNetworking;
RCTNetworkingIOS as typeof RCTNetworking;
PlatformColorValueTypesAndroid as typeof PlatformColorValueTypes;

// The iOS module for `DynamicColorIOS` uses this export.
const {DynamicColorIOSPrivate, ...platformColorIOS} =
  PlatformColorValueTypesIOS;
platformColorIOS as typeof PlatformColorValueTypes;

BackHandlerAndroid as typeof BackHandler;
BackHandlerIOS as typeof BackHandler;
PlatformAndroid as typeof Platform;
PlatformIOS as typeof Platform;
ReactDevToolsSettingsManagerAndroid as typeof ReactDevToolsSettingsManager;
ReactDevToolsSettingsManagerIOS as typeof ReactDevToolsSettingsManager;
PlatformTraitsAndroid as typeof PlatformTraits;
PlatformTraitsIOS as typeof PlatformTraits;
TextInputCommandsAndroid as typeof TextInputCommands;
TextInputCommandsIOS as typeof TextInputCommands;
