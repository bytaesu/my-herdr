# Working on my-herdr

This repo is a Herdr layout (`layouts/`) and the mods it uses (`mods/`), cloned from Herdr's own.
`upstream/` keeps the shipped originals they were cloned from, at the Herdr version in `upstream/VERSION`.
Herdr's app home is `~/.config/herdr-app` unless `HERDR_APP_HOME` says otherwise; call it `$H`. Read
`$H/AGENTS.md` (Herdr's own guide) before changing a mod.

## Install into Herdr

Follow "Layouts and mods other people made" in `$H/AGENTS.md`: read every mod first and tell the person
what it runs (`exec`, `hc`) before copying. In short:

```sh
H="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
cp -R mods/* "$H/mods/"
cp layouts/*.json "$H/layouts/"
for mod in mods/*/; do herdr-app check "$H/$mod"; done
herdr-app do layout.switch '{"name":"my-herdr"}'
```

`optional/` holds opt-ins, listed in `optional/README.md`. Offer them after installing and apply only what
the person wants. Merge into their files; never replace them. Editing `keys.json` stops Herdr from adding
new default shortcuts to it, so say so before the first edit.

## Rules

- Keep Herdr's files as shipped. A change goes in `features/<name>.js`, starting with `// @ts-check`
  and a short comment on why; the shipped file gets only the hook lines that call it.
  `diff -r upstream/<cloned_from> mods/<mod> -x features` shows a mod's hooks.
- A behavior someone might not want gets a switch in the layout's `options` and reads it with
  `layoutOptions()`. When the option is missing, behave as its default says, so the mod works in other layouts.
- Mods are plain JavaScript run by Herdr's engine: no TypeScript, no Node APIs.
- Run `pnpm install` once, then `pnpm fmt` and `pnpm lint`, and look at the app (`herdr-app status` shows
  load errors, `herdr-app shot` the window) before calling a change done.
  Files Herdr ships keep Herdr's shape: `upstream/`, `layouts/` and each mod's top-level files are in the
  `ignorePatterns` of `.oxfmtrc.jsonc` and `.oxlintrc.jsonc`, so the diff and the merge below stay hook lines only.
- While `herdr-app --version` matches `upstream/VERSION`, `upstream/` must equal Herdr's originals byte for
  byte: `diff -r upstream/<cloned_from> "$H/mods/<cloned_from>" -x gpui-kit.d.ts -x jsconfig.json` per mod,
  `cmp upstream/<cloned_from>.json "$H/layouts/<cloned_from>.json"` per layout. The merge below trusts it as
  the old original, so restore any drift before Herdr updates.
- Update README.md's list when a feature is added, removed or renamed.

## Carry the hooks onto a new Herdr version

Herdr replaces its shipped mods and layouts on every start, so after an update `$H` holds the new
originals and `upstream/` the old ones. `upstream/` has one folder per mod and one file per layout, named
after what each was cloned from (`cloned_from` in its `mod.json` or layout file).

1. **Check.** If `herdr-app --version` is newer than `upstream/VERSION`, read that version's entries in
   `$H/update-notes-cache.md`, and see whether each `cloned_from` mod still ships: `ls "$H/mods"`, and what
   `$H/layouts/main.json` uses.
2. **Merge** when the shipped mods are still there: three ways per file, the old original, ours, the new
   original.

   ```sh
   H="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
   from() { node -p "require('./$1').cloned_from.name"; }
   for mod in mods/*/; do
     base=$(from "${mod}mod.json")
     for f in upstream/"$base"/*; do
       f=${f##*/}
       git merge-file "$mod$f" "upstream/$base/$f" "$H/mods/$base/$f"
     done
   done
   for layout in layouts/*.json; do
     base=$(from "$layout")
     git merge-file "$layout" "upstream/$base.json" "$H/layouts/$base.json"
   done
   ```

   Resolve conflict markers by keeping Herdr's new code and re-adding our hook. Copy files Herdr added to
   a shipped mod, and delete the ones it removed.

3. **Re-clone** when a shipped mod is gone or replaced (0.1.19 swapped `spaces`, `agents` and
   `workspace-chrome` for `sheet-side`). Find what the new `main.json` uses, clone it with
   `herdr-app do mod.clone '{"name":"<shipped>","as":"<ours>"}'` in `$H` (an existing name is refused, so
   move ours aside first), copy our `features/` in, re-add the hooks (the old `diff -r upstream/... mods/...`
   lists them), and bring the folder back into `mods/`. A mod with a new name starts with empty saved
   state: copy `$H/data/<old>/` to `$H/data/<new>/` before it first loads.
4. **Record.** Copy the new originals into `upstream/` (without `gpui-kit.d.ts` and `jsconfig.json`), drop
   originals nothing is cloned from any more, and write the version to `upstream/VERSION`, each
   `cloned_from.version`, and the README badge.
5. **Verify.** Check that `upstream/` now equals `$H`'s originals, as in Rules. Install, run `pnpm fmt` and
   `pnpm lint`, then `herdr-app check` each mod and `herdr-app status` for errors. Look at each README item
   in the app (`herdr-app shot`). For the worktree dialog, open it on a linked worktree in a throwaway tab,
   `herdr-app do tab.new '{"name":"wt-test","mod":"<worktree mod>","props":{"folder":"<linked worktree>"}}'`,
   check both Branch from rows, then close that tab by its id.
