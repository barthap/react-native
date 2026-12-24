/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#import <Foundation/Foundation.h>
#import <React/RCTUtils.h>
#import <react/renderer/components/modal/ModalHostViewUtils.h>

namespace facebook::react {

Size ModalHostViewScreenSize(void)
{
  CGSize screenSize = RCTScreenSize();
  return {.width = screenSize.width, .height = screenSize.height};
}

} // namespace facebook::react
