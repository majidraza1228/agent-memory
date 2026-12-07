---
name: write-spec
description: Turn a rough backlog idea or issue into an agent-readable spec with testable acceptance criteria. Use when someone describes a feature, bug, or ticket that has no spec yet.
allowed-tools: Read, Grep, Glob, Write, Edit
---

# Write a spec

Only create or edit files under `specs/` and `docs/backlog.md`.

1. Read `specs/CLAUDE.md`, `specs/_template.md`, and `src/CLAUDE.md` for naming conventions.
2. Read the code the idea touches so criteria use real class and function names.
3. Pick the next free `TASK-NNN`. Create `specs/TASK-NNN-<kebab-slug>.md` from the template.
4. Fill Problem, Scope (In **and** Out), Acceptance criteria, API changes, Non-functional.
   - Each AC is Given/When/Then and testable by pytest alone.
   - Include at least one error/exception AC and one backward-compatibility AC.
5. Leave Design, Implementation plan and Review notes as placeholders. Set `status: ready`.
6. Add the row to `specs/README.md` and the item to `docs/backlog.md`.
7. List every assumption you made so a human can confirm before `/ship-ticket`.
