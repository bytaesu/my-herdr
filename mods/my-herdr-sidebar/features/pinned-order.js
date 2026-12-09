// @ts-check
// Pinned agents are a hand-picked shortlist, so their order is yours: drag a
// row onto another to take its place. Priority and grouped order stay automatic.
// The saved order also drives agent.next/prev, through setAgentOrder.

import { div } from "gpui-kit";
import { layoutOptions } from "herdr";

/** @typedef {Record<string, `#${string}`>} Theme */
/** @typedef {{ agent: import("herdr").AgentInfo }} Item */

const KEY = "pinned.order";

/** @returns {string[]} */
function load() {
  try {
    const order = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(order) ? order : [];
  } catch {
    return [];
  }
}

const enabled = () => layoutOptions().drag_pinned !== false;

export class PinnedOrder {
  /** @param {boolean} persist */
  constructor(persist) {
    this.persist = persist;
    this.order = load();
    /** @type {string | null} the agent being dragged */
    this.pressed = null;
    /** @type {string | null} */
    this.over = null;
  }

  /**
   * Pinned items in their saved order; new pins go last.
   * @template {Item} T
   * @param {T[]} items
   */
  sort(items) {
    if (!enabled()) return items;
    const at = (/** @type {T} */ item) => {
      const i = this.order.indexOf(item.agent.address);
      return i === -1 ? Infinity : i;
    };
    return [...items].sort((a, b) => at(a) - at(b));
  }

  /**
   * A pinned row that can be dragged onto another, as in the space list.
   * @template {import("gpui-kit").NativeElement} E
   * @param {Theme} t
   * @param {E} row
   * @param {import("herdr").AgentInfo} a
   * @param {number} i
   * @param {Item[]} members
   */
  row(t, row, a, i, members) {
    if (!enabled()) return row;
    const from = members.findIndex((m) => m.agent.address === this.pressed);
    return row
      .relative()
      .when(this.pressed === a.address && this.over !== a.address, (el) => el.opacity(0.5))
      .when(from !== -1 && from !== i && this.over === a.address, (el) =>
        el.child(
          div()
            .absolute()
            .left(0)
            .right(0)
            .h(2)
            .bg(t.accent)
            .when(from < i, (line) => line.bottom(0))
            .when(from > i, (line) => line.top(0)),
        ),
      )
      .on_mouse_down("left", () => {
        this.pressed = this.over = a.address;
      })
      .on_mouse_move((_e, cx) => {
        if (this.pressed === null || this.over === a.address) return;
        this.over = a.address;
        cx.notify();
      })
      .on_mouse_up("left", (_e, cx) => {
        if (this.pressed !== null && this.pressed !== a.address) this.drop(a.address, members);
        this.pressed = this.over = null;
        cx.notify();
      });
  }

  /**
   * @param {string} onto
   * @param {Item[]} members
   */
  drop(onto, members) {
    const order = members.map((m) => m.agent.address);
    order.splice(order.indexOf(onto), 0, ...order.splice(order.indexOf(this.pressed), 1));
    this.order = order;
    if (this.persist) localStorage.setItem(KEY, JSON.stringify(order));
  }

  /** Ends a drag released outside the pinned rows. */
  cancel(/** @type {{ notify(): void }} */ cx) {
    if (this.pressed === null) return;
    this.pressed = this.over = null;
    cx.notify();
  }
}
