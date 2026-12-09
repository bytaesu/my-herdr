// @ts-check
// repoOf tells "not a git repository" by git's English text, so a Korean (or
// any non-English) locale showed git's raw error instead. Local runs force
// LC_ALL=C; remote ones stay as they are, since a remote may be Windows.

/**
 * The command and arguments for exec.
 * @param {string[]} args
 * @param {string | null | undefined} on
 * @returns {[string, string[]]}
 */
export const englishGit = (args, on) =>
  on ? ["git", args] : ["env", ["LC_ALL=C", "git", ...args]];
