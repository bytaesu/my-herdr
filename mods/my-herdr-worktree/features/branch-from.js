// @ts-check
// A new branch starts from a checkout you can see, not an implicit HEAD.
// From the main worktree that is its branch; from inside a worktree you pick
// the main worktree's branch (default) or this worktree's. A checkout behind
// its upstream shows ↓N, as of the last fetch: pull there to catch up, since
// the dialog never fetches.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";

/** @typedef {Record<string, `#${string}`>} Theme */
/** @typedef {{ dir: string, label: string, note: string, upstream?: string, behind: number }} Base */
/** @typedef {(dir: string, args: string[]) => Promise<{ ok: boolean, out: string }>} Git */
/** @typedef {{ bases?: Base[], pick: number, input: { focus(): void } }} Picker */

/**
 * @param {{ main: string, top: string, linked: boolean }} repo
 * @param {Git} git
 * @returns {Promise<Base[]>}
 */
export async function bases(repo, git) {
  /** @returns {Promise<Base>} */
  const base = async (/** @type {string} */ dir, /** @type {string} */ note) => {
    const branch = await git(dir, ["branch", "--show-current"]);
    if (!branch.ok || !branch.out)
      return {
        dir,
        note,
        label: `detached ${(await git(dir, ["rev-parse", "--short", "HEAD"])).out}`,
        behind: 0,
      };
    const upstream = await git(dir, ["rev-parse", "--abbrev-ref", "@{upstream}"]);
    const behind = upstream.ok
      ? Number((await git(dir, ["rev-list", "--count", "HEAD..@{upstream}"])).out) || 0
      : 0;
    return { dir, note, label: branch.out, upstream: upstream.out, behind };
  };
  const main = await base(repo.main, "main worktree");
  if (!repo.linked) return [main];
  return [main, await base(repo.top, "this worktree")];
}

/**
 * ↑/↓ move the pick while the branch name keeps the keyboard.
 * @param {Picker} view
 * @param {{ key: string }} e
 * @param {{ stop_propagation(): void, notify(): void }} cx
 */
export function pickBase(view, e, cx) {
  const n = view.bases?.length ?? 0;
  if (n < 2 || (e.key !== "down" && e.key !== "up")) return;
  view.pick = (view.pick + 1) % n;
  cx.stop_propagation();
  cx.notify();
}

/**
 * @param {Theme} t
 * @param {Picker} view
 */
export function branchFrom(t, view) {
  /** @param {Base} b @param {number} i */
  const row = (b, i) => {
    const on = i === view.pick;
    return h_flex()
      .id(`base-${i}`)
      .flex_none()
      .h(34)
      .px(10)
      .gap(8)
      .items_center()
      .rounded(7)
      .cursor_pointer()
      .when(on, (el) => el.bg(t.selected))
      .when(!on, (el) => el.hover((s) => s.bg(t.hover)))
      .on_click((_e, cx) => {
        view.pick = i;
        view.input.focus();
        cx.notify();
      })
      .child(
        div()
          .flex_1()
          .min_w(0)
          .truncate()
          .text_color(on ? t.foreground : t.muted)
          .child(b.label),
      )
      .when(b.behind > 0, (el) =>
        el.child(
          div()
            .id(`behind-${i}`)
            .flex_none()
            .text_size(11.5)
            .text_color(t.ansi3)
            .tooltip(
              `${b.behind} behind ${b.upstream} as of the last fetch. Pull there to catch up.`,
            )
            .child(`↓${b.behind}`),
        ),
      )
      .child(div().flex_none().text_size(11).text_color(t.dim).child(b.note));
  };
  return v_flex()
    .gap(2)
    .child(div().pb(2).text_size(11).text_color(t.dim).child("Branch from"))
    .children(view.bases.map(row))
    .child(
      div()
        .pt(4)
        .text_size(11)
        .text_color(t.dim)
        .child("If the branch already exists, it opens as is."),
    );
}
