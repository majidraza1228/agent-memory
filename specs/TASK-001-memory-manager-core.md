---
id: TASK-001
title: Memory Manager core store
status: ready
owner: majidraza1228
---

# TASK-001: Memory Manager core store

## Problem
Agents today have no persistent memory — every session starts blank. Developers building long-horizon
agents need a typed, queryable store for three categories of memory (episodic, semantic, procedural)
that survives process restarts and is easy to swap out for a different backend later.

## Scope
- In: `MemoryType` enum, `Memory` dataclass, `MemoryStore` abstract interface, in-memory implementation, SQLite implementation, basic CRUD + filtered list
- Out: embeddings, semantic search, consolidation pipeline, write-back pipeline, any HTTP API

## Acceptance criteria
- [ ] AC1: Given a `MemoryStore`, when I call `add(memory)`, then it returns a `Memory` with a non-empty `id` and the same fields I passed in
- [ ] AC2: Given stored memories of mixed types, when I call `list(memory_type=MemoryType.EPISODIC)`, then only episodic memories are returned
- [ ] AC3: Given a stored memory, when I call `get(id)`, then it returns that memory; when I call `get("nonexistent")`, then it raises `MemoryNotFound`
- [ ] AC4: Given a stored memory, when I call `delete(id)`, then subsequent `get(id)` raises `MemoryNotFound`
- [ ] AC5: Given a stored memory, when I call `update(id, content="new")`, then `get(id).content` equals `"new"`
- [ ] AC6: Given memories added in order, when I call `list()` with no filters, then all memories are returned ordered by `created_at` descending
- [ ] AC7: Given an `InMemoryStore`, when the process restarts (new instance), then previously added memories are gone — confirming the SQLite store is needed for persistence
- [ ] AC8: Given a `SQLiteStore(path)`, when I add memories and create a new `SQLiteStore(path)`, then the same memories are returned by `list()`
- [ ] AC9: Given any `MemoryStore` subclass, when I run the shared test suite against it, then all AC1–AC6 pass — confirming the interface contract holds for both backends

## API / interface changes

```python
class MemoryType(str, Enum):
    EPISODIC = "episodic"
    SEMANTIC = "semantic"
    PROCEDURAL = "procedural"

@dataclass
class Memory:
    id: str
    memory_type: MemoryType
    content: str
    metadata: dict[str, str]
    created_at: datetime
    updated_at: datetime

class MemoryStore(ABC):
    def add(self, memory_type: MemoryType, content: str, metadata: dict[str, str] | None = None) -> Memory: ...
    def get(self, id: str) -> Memory: ...          # raises MemoryNotFound
    def update(self, id: str, content: str) -> Memory: ...
    def delete(self, id: str) -> None: ...
    def list(self, memory_type: MemoryType | None = None) -> list[Memory]: ...
```

New exception: `MemoryNotFound(id)` in `src/agent_memory/exceptions.py`.

## Non-functional
- No new runtime dependencies beyond what's in `pyproject.toml` (sqlite3 is stdlib)
- Both stores must pass the identical shared pytest suite (parametrize over backends)
- SQLite schema uses a single `memories` table; migration file at `src/agent_memory/memory/migrations/0001_initial.sql`
- Assumptions: `metadata` values are strings only (no nested objects) for now

## Design
_Filled in by the `planner` agent._

## Implementation plan
_Filled in by the `planner` agent._

## Review notes
_Filled in by the `reviewer` agent._
