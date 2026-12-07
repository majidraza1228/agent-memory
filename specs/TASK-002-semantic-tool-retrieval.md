---
id: TASK-002
title: Semantic tool retrieval
status: ready
owner: majidraza1228
---

# TASK-002: Semantic tool retrieval

## Problem
Agents with large tool registries (20+ tools) waste context window on tools irrelevant to the current
task. Passing all tools bloats every request, reduces reasoning quality, and hits token limits on
complex tasks. Developers need a way to register all tools once and retrieve only the most relevant
ones for a given task query at runtime.

## Scope
- In: `ToolDefinition` dataclass, `SemanticToolIndex` class, `add_tool`, `retrieve(query, top_k)`, cosine-similarity ranking using numpy, in-memory index
- Out: persistent index storage, real embedding API calls (use a stub embedder in tests), caching, streaming retrieval, automatic re-indexing

## Acceptance criteria
- [ ] AC1: Given a `SemanticToolIndex` with 5 registered tools, when I call `retrieve("read a file from disk", top_k=2)`, then 2 `ToolDefinition` objects are returned
- [ ] AC2: Given tools with descriptions "read file", "write file", "search the web", "send email", "query database", when I retrieve with query "file operations", then both file tools rank above the others
- [ ] AC3: Given `top_k=3` and only 2 tools in the index, when I call `retrieve(...)`, then 2 tools are returned (not an error)
- [ ] AC4: Given `top_k=0` or negative, when I call `retrieve(...)`, then `ValueError` is raised
- [ ] AC5: Given an empty index, when I call `retrieve(...)`, then an empty list is returned
- [ ] AC6: Given a tool already in the index, when I call `add_tool` with the same `name`, then `DuplicateToolName` is raised
- [ ] AC7: Given a `SemanticToolIndex`, when I call `list_tools()`, then all registered tool names are returned

## API / interface changes

```python
@dataclass
class ToolDefinition:
    name: str
    description: str
    parameters: dict[str, object]   # JSON-schema style

class SemanticToolIndex:
    def __init__(self, embedder: Embedder) -> None: ...
    def add_tool(self, tool: ToolDefinition) -> None: ...  # raises DuplicateToolName
    def retrieve(self, query: str, top_k: int) -> list[ToolDefinition]: ...
    def list_tools(self) -> list[str]: ...

class Embedder(Protocol):
    def embed(self, texts: list[str]) -> list[list[float]]: ...
```

Tests inject a `StubEmbedder` that returns deterministic fake vectors — no real API calls.
New exception: `DuplicateToolName(name)` in `src/agent_memory/exceptions.py`.

## Non-functional
- numpy is already a dependency; no additional installs
- Retrieval must work without network access (embedder is injected)
- Ranking uses cosine similarity; ties broken by insertion order
- Assumptions: embeddings are fixed-dimension floats; dimension checked on first `add_tool` call

## Design
_Filled in by the `planner` agent._

## Implementation plan
_Filled in by the `planner` agent._

## Review notes
_Filled in by the `reviewer` agent._
