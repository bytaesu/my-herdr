// @ts-check
// Room under a list's last row, so scrolling to the end doesn't leave it
// sitting on the footer or the divider.

import { div } from "gpui-kit";

export const listEnd = () => div().h(12).flex_none();
