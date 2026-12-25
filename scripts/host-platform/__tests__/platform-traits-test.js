/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @noflow
 * @format
 */

const android = require('../../../packages/react-native-android/js/PlatformTraits');
const ios = require('../../../packages/react-native-ios/js/PlatformTraits');
const macos = require('../../../packages/react-native-macos/js/PlatformTraits');

describe('PlatformTraits', () => {
  // A trait that a platform does not answer is `undefined`, and the shared code
  // then takes the wrong branch without an error.
  it.each([
    ['android', android],
    ['macos', macos],
  ])('%s answers each trait that iOS answers', (_, traits) => {
    expect(Object.keys(traits).sort()).toEqual(Object.keys(ios).sort());
    expect(Object.values(traits)).not.toContain(undefined);
  });

  // React Native 0.89 has these answers as `Platform.OS` checks.
  it('keeps the behavior of React Native 0.89 on iOS and Android', () => {
    const {metroConnectionHelp: iosHelp, ...iosTraits} = ios;
    const {metroConnectionHelp: androidHelp, ...androidTraits} = android;

    expect(iosTraits).toEqual({
      buttonColorIsTitleColor: true,
      hasRedBoxModule: true,
      isHoverAlwaysEnabled: false,
      nativeEventEmitterNeedsModule: true,
      supportsZoomToRect: true,
      textInputCanLoseFocusSilently: false,
      textInputPressIsCancelable: true,
      uiManagerConstantsHaveViewManagers: true,
      viewConfigsHaveEventAttributes: true,
    });
    expect(androidTraits).toEqual({
      buttonColorIsTitleColor: false,
      hasRedBoxModule: false,
      isHoverAlwaysEnabled: false,
      nativeEventEmitterNeedsModule: false,
      supportsZoomToRect: false,
      textInputCanLoseFocusSilently: false,
      textInputPressIsCancelable: false,
      uiManagerConstantsHaveViewManagers: false,
      viewConfigsHaveEventAttributes: false,
    });
    expect(iosHelp).toBe(
      '- Ensure that the Metro URL is correctly set in AppDelegate',
    );
    expect(androidHelp).toMatch(/^- Ensure that your device\/emulator is/);
    expect(androidHelp).toMatch(/adb reverse tcp:8081.*\n.*10\.0\.1\.1:8081$/);
  });
});
