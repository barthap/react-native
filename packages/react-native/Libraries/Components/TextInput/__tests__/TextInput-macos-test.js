/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

'use strict';

jest.unmock('../TextInput');

describe('TextInput on macOS', () => {
  beforeEach(() => {
    jest.resetModules();
    const Platform = require('../../../Utilities/Platform').default;
    // $FlowFixMe[incompatible-type] - `Platform.OS` needs to be read-only.
    Platform.OS = 'macos';
  });

  it('renders the native text input', () => {
    const React = require('react');
    const TextInput = require('../TextInput').default;
    const {act, create} = require('react-test-renderer');

    let renderer;
    act(() => {
      renderer = create(<TextInput value="text" />);
    });

    const input = renderer?.toJSON();
    expect(input?.type).toBe('RCTSinglelineTextInputView');
    expect(input?.props.text).toBe('text');
  });
});
