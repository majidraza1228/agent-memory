# src/agent_memory/: library code rules

Root `CLAUDE.md` still applies.

## Layering
- `memory/`: memory types, store interface, in-memory and SQLite implementations
- `retrieval/`: semantic tool index and query logic
- `pipelines/`: extraction, consolidation, and write-back workers
- `agent.py`: top-level agent that wires memory + retrieval + pipelines together

No cross-layer imports that skip a layer. Pipelines may call memory and retrieval; the agent calls all.

## Conventions
- Every public function and class has a type annotation — mypy strict is enforced
- No `print()` — use the `logging` module
- Raise typed exceptions (define them in `exceptions.py`), not bare `Exception`
- Keep each module under ~200 lines; split if bigger
