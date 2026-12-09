# my-herdr

[![Base: Herdr 0.1.21](https://img.shields.io/badge/base-Herdr_0.1.21-black)](upstream/)

The default [Herdr](https://herdr.dev) layout, refined for my daily workflow.

## What's different

- Agent status dots in the open sidebar
- Worktrees fold under their repo, with a count
- No ahead/behind counts in the space list
- Drag to reorder pinned agents
- Twelve space colors
- Bottom padding `12px` in the Spaces and Agents lists
- New worktree asks which branch to start from, with an optional `⌘⇧N`
- A clear message when New worktree opens outside a git repository
- Terminal padding `[12, 3]` (x, y)
- Optional Claude and Codex icons

Changes to the mods live in their `features/` folders, and some can be switched off in Settings › Look.

## Install

Ask your coding agent:

```
Read `herdr-app --skill`, then add github.com/bytaesu/my-herdr to Herdr.
```

It follows Herdr's own steps for layouts from GitHub and switches to **my-herdr**.

Or copy the files yourself, then pick **my-herdr** in Settings › Look:

```sh
git clone https://github.com/bytaesu/my-herdr
cd my-herdr
cp -R mods/* ~/.config/herdr-app/mods/
cp layouts/my-herdr.json ~/.config/herdr-app/layouts/
```

`⌘⇧N` and the Claude and Codex icons are [optional](optional/).
