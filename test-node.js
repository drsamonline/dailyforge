// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/* test-node.js — the entry point a checker looks for.
 *
 * The package is ESM (`"type": "module"`), so this file is ESM.
 *
 * The suite is vitest over a pnpm workspace, and vitest prints "Tests  108 passed (108)" — a shape the
 * fleet's `claims` gate does not read, so the number in the README could not be checked against
 * anything. This runs the local vitest, reads its total and prints it in the fleet's own shape.
 *
 * It needs the workspace installed (`pnpm install`), which CI does and a bare clone does not; without it
 * this exits non-zero rather than reporting a count it did not earn. `--reporter=basic` is deliberately
 * not passed: vitest 5 does not have that reporter, and naming it makes the run fail before a test.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(HERE, "node_modules", ".bin", process.platform === "win32" ? "vitest.cmd" : "vitest");
const run = spawnSync(bin, ["run"], { cwd: HERE, encoding: "utf8", timeout: 300000 });
/* vitest colours its summary, so the total arrives as `Tests  \u001b[1m\u001b[32m108 passed`. The escapes
 * are stripped before the count is read — otherwise a perfectly good run reports 0.
 * The ESC code point is the thing being matched, so no-control-regex is off for this one line. */
// eslint-disable-next-line no-control-regex
const out = (String(run.stdout || "") + String(run.stderr || "")).replace(/\u001b\[[0-9;]*m/g, "");
const passed = /Tests\s+(\d+) passed/.exec(out);
const failed = /Tests\s+.*?(\d+) failed/.exec(out);
const p = passed ? Number(passed[1]) : 0;
const f = failed ? Number(failed[1]) : 0;
if (!passed) console.error(out.trim().split("\n").slice(-4).join("\n"));
console.log("\n" + p + " passed, " + f + " failed");
process.exit(run.status === 0 && f === 0 && passed ? 0 : 1);
