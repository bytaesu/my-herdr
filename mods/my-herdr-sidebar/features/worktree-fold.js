// @ts-check
// A checkout with many worktree spaces folds them away, like an agent's
// helpers: the chevron shows how many and the most urgent hidden status.
// The active worktree stays in view.

import { svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { layoutOptions } from "herdr";
import { urgency } from "../agents.js";

/** @typedef {Record<string, `#${string}`>} Theme */
/** @typedef {{ w: import("herdr").SpaceInfo, g: { repo: unknown } | null, tree: boolean }} Row */
/** @typedef {Row & { kids?: Row[], folded?: boolean }} FoldRow */

const KEY = "repos.folded";
const keyOf = (/** @type {Row} */ r) => `${r.w.machine ?? ""}:${r.g.repo}`;

/** @returns {Set<string>} */
export function loadFolds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

/**
 * Rows as the space list orders them; each checkout gets its worktrees as `kids`.
 * @param {Row[]} rows
 * @param {Set<string>} folds
 * @returns {FoldRow[]}
 */
export function foldWorktrees(rows, folds) {
  if (layoutOptions().fold_worktrees === false) return rows;
  /** @type {FoldRow[]} */
  const out = [];
  /** @type {FoldRow | null} */
  let parent = null;
  for (const r of rows) {
    if (!r.tree) {
      parent = { ...r, kids: [], folded: Boolean(r.g) && folds.has(keyOf(r)) };
      out.push(parent);
      continue;
    }
    const own = parent?.g?.repo === r.g.repo;
    if (own) parent.kids.push(r);
    if (!own || !parent.folded || r.w.active) out.push(r);
  }
  return out;
}

/**
 * @param {Theme} t
 * @param {FoldRow} r
 * @param {Set<string>} folds
 * @param {boolean} persist
 */
export function foldToggle(t, r, folds, persist) {
  const { w, kids, folded } = r;
  /** @type {import("herdr").Status | null} */
  const none = null;
  const top = kids.reduce(
    (top, k) => (urgency(k.w.status) > urgency(top) ? k.w.status : top),
    none,
  );
  return h_flex()
    .id(`space-fold-${w.id}`)
    .gap(2)
    .px(2)
    .flex_none()
    .items_center()
    .rounded(4)
    .text_size(11.5)
    .text_color(folded ? (t[top] ?? t.dim) : t.dim)
    .hover((s) => s.bg(t.hover).text_color(t.foreground))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => {
      const key = keyOf(r);
      if (folded) folds.delete(key);
      else folds.add(key);
      if (persist) localStorage.setItem(KEY, JSON.stringify([...folds]));
      cx.notify();
    })
    .tooltip(folded ? "Show worktrees" : "Hide worktrees")
    .child(svg(`mods/workspace-chrome/chevron-${folded ? "right" : "down"}.svg`).size(11))
    .when(folded, (el) => el.child(String(kids.length)));
}
