#!/usr/bin/env node
// PostToolUse gate: after every edit to a Python file, lint that file and typecheck the package.
// Failures are fed straight back to Claude, so it fixes them in the same turn.
import { spawnSync } from "node:child_process";
import { block, log, projectDir, readPayload, rel } from "./lib.mjs";

const payload = await readPayload();
const path = rel(payload.tool_input?.file_path ?? "");

if (!/^(src|tests)\/.*\.py$/.test(path)) process.exit(0);

const run = (cmd, args) =>
  spawnSync(cmd, args, { cwd: projectDir, encoding: "utf8", shell: process.platform === "win32" });

const problems = [];
const lint = run("ruff", ["check", path]);
if (lint.status !== 0) problems.push(`Ruff failed for ${path}:\n${lint.stdout}${lint.stderr}`);

const typecheck = run("mypy", ["src/agent_memory"]);
if (typecheck.status !== 0) problems.push(`Mypy errors:\n${typecheck.stdout}${typecheck.stderr}`);

if (problems.length > 0) {
  block("check-edit", `Verification failed after editing ${path}. Fix before continuing.\n\n${problems.join("\n\n").slice(0, 6000)}`, { path });
}
log("check-edit", "pass", { path });
process.exit(0);
