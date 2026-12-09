// @ts-check
// ⌘⇧N opens this dialog with mod.open, which passes no props. Without a space
// or folder it becomes New worktree for the active space, from the focused
// pane's folder, the same place the tab bar's + menu would use.

import { props as given, spaces, panes } from "herdr";

/** @type {Record<string, unknown> | null} */
let opened = null;

/** The dialog's props, with those defaults when it was opened bare. */
export function props() {
  const p = given() ?? {};
  if (p.space || p.folder) return p;
  if (opened?.overlay !== p.overlay) {
    opened = {
      action: "new",
      space: spaces().find((s) => s.active)?.id,
      folder: panes().find((x) => x.focused)?.cwd,
      ...p,
    };
  }
  return opened;
}
