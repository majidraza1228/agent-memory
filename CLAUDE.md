# agent-memory: project context

Loaded into every Claude Code session in this repo. Nested `CLAUDE.md` files in `src/`, `tests/`
and `specs/` add rules for those directories. Keep all of them short, factual and current.

## What this is
A Python library and CLI for memory-first agent architecture: a Memory Manager for different memory
types, semantic tool retrieval that scales without bloating context, and extraction/consolidation/
write-back pipelines that let agents autonomously update what they know across sessions.

## Commands
- `pip install -e ".[dev]"`: install the package + dev tools
- `python -m agent_memory`: run the agent (once implemented)
- `npm run verify`: secret scan + lint + typecheck + tests with coverage gates. **Must pass before any PR.**
- `npm run factory:wt -- new TASK-NNN`: isolated git worktree + branch for a ticket
- `npm run factory:trace`: summary of the last session's hook trace (blocks, edits, verify runs)

(The factory scripts use Node.js which ships with Claude Code; you do not need to install it separately.)

## Layout
- `src/agent_memory/`: library code; see `src/CLAUDE.md`
- `tests/`: pytest tests; see `tests/CLAUDE.md`
- `specs/`: one spec per ticket; see `specs/CLAUDE.md`
- `.claude/agents/`: stage sub-agents. `.claude/skills/`: reusable procedures. `.claude/hooks/`: gates
- `scripts/factory/`: worktrees, parallel runs, secret scan, trace report. `.githooks/`: git gates
- `.factory/` (git-ignored): traces and verify logs for human inspection

## Conventions
- Python 3.11+, strict mypy, ruff linting (line length 100)
- No `print()` in `src/agent_memory/` — use `logging`
- Read secrets from env vars; document them in `.env.example`
- Use `anthropic` SDK for all Claude calls; default model `claude-sonnet-4-6`
- Errors are typed exceptions, not bare strings
- Commit subjects start with `TASK-NNN:` (or `factory:`, `chore:`, `docs:`, `fix:`)

## The pipeline: Plan -> Design -> Build -> Test -> PR
| Stage | Who | Output |
| --- | --- | --- |
| Spec | human or `/new-spec` | `specs/TASK-NNN-*.md`, status `ready` |
| Plan + Design | `planner` agent | Design + Implementation plan sections, status `planned` |
| Test (red) | `test-writer` agent | failing AC-named tests, status `in_progress` |
| Build (green) | `builder` agent | smallest `src/` change, `npm run verify` green, status `in_review` |
| Review | `reviewer` agent (or `/review-pr`) | verdict in Review notes |
| PR | `/ship-ticket` orchestrator | PR with verdict, trace summary, verify log |

No spec, no code. Run one ticket with `/ship-ticket specs/<file>.md`; run several with
`/parallel-tickets TASK-002 TASK-003` (one worktree each, never on `main`).

## Guardrails (enforced by hooks; do not try to bypass)
- Protected: `.env*`, lockfile, `.git/`, `.githooks/`, `.claude/hooks/`, `.claude/settings.json`,
  CI workflows, `scripts/factory/`, and quality configs (`pyproject.toml`)
- No secrets in code or commands; read them from env vars and document in `.env.example`
- Never skip tests, weaken thresholds, use `--no-verify`, force push, push to `main`, or `rm -rf`
