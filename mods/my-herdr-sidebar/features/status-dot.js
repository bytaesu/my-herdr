// @ts-check
// The shipped list marks a space's agent status only on the folded rail.
// This keeps it in the open list too, in a fixed slot so rows line up.

import { h_flex } from "gpui-base";
import { layoutOptions } from "herdr";

/** @typedef {Record<string, `#${string}`>} Theme */

export const statusDots = () => layoutOptions().space_status_dots !== false;

/**
 * @param {Theme} t
 * @param {import("herdr").Status | undefined} status
 */
export function statusDot(t, status) {
  return h_flex()
    .w(8)
    .flex_none()
    .justify_center()
    .text_size(8)
    .text_color(t[status] ?? t.unknown)
    .when(Boolean(status), (el) => el.child("●"));
}
