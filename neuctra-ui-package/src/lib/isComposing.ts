import type { KeyboardEvent } from "react";

/** True while a key belongs to an input method (Japanese, Chinese, Korean). Safari reports the Enter that ends it only as key code 229. */
export const isComposing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;
