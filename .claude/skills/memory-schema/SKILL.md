---
name: memory-schema
description: Add or change a memory type or storage schema safely. Use for any ticket that adds a new MemoryType variant, changes stored fields, or migrates the SQLite memory store.
allowed-tools: Read, Grep, Glob, Edit, Write, Bash(npm run verify), Bash(pytest:*), Bash(git diff:*)
---

# Memory schema change

The memory store is the foundation all pipelines depend on. Changes here are high-risk.

Rules:
- Schema migrations live in `src/agent_memory/memory/migrations/NNNN_short_name.sql`, numbered, **append-only**. Never edit a migration that is on `main`; write a new one.
- Every migration must be safe on a non-empty database: add columns as nullable or with a DEFAULT, backfill in the same migration, add NOT NULL only after the backfill.
- No destructive change (DROP COLUMN/TABLE, type narrowing) without a spec that explicitly says so.
- The `MemoryStore` interface stays the contract. The in-memory and SQLite implementations must pass the same shared test suite.
- New `MemoryType` variants must be additive: existing retrieval and pipeline code must not break.

Steps:
1. Read the spec's Design section; confirm which fields, types, and indexes change.
2. Write the next numbered migration file (note the manual rollback SQL in a comment).
3. Update the `MemoryType` enum, the `Memory` dataclass/TypedDict, and both store implementations.
4. Add a test that runs all migrations on an empty DB **and** on a DB seeded at the previous schema version.
5. Run `npm run verify`. Report: migration file name, rollback SQL, test names added.
