// @ts-check
// Ahead/behind counts belong to the terminal, where git already shows them.
// The space list stays quiet unless the layout option asks for them.

import { layoutOptions } from "herdr";

export const gitCounts = () => layoutOptions().git_counts === true;
