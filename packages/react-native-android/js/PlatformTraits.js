/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict
 * @format
 */

export const buttonColorIsTitleColor: boolean = false;
export const hasRedBoxModule: boolean = false;
export const isHoverAlwaysEnabled: boolean = false;
export const metroConnectionHelp: string = `- Ensure that your device/emulator is connected to your machine and has USB debugging enabled - run 'adb devices' to see a list of connected devices
- If you're on a physical device connected to the same machine, run 'adb reverse tcp:8081 tcp:8081' to forward requests from your device
- If your device is on the same Wi-Fi network, set 'Debug server host & port for device' in 'Dev settings' to your machine's IP address and the port of the local dev server - e.g. 10.0.1.1:8081`;
export const nativeEventEmitterNeedsModule: boolean = false;
export const supportsZoomToRect: boolean = false;
export const textInputCanLoseFocusSilently: boolean = false;
export const textInputPressIsCancelable: boolean = false;
export const uiManagerConstantsHaveViewManagers: boolean = false;
export const viewConfigsHaveEventAttributes: boolean = false;
