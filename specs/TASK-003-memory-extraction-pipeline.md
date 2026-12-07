---
id: TASK-003
title: Memory extraction pipeline
status: ready
owner: majidraza1228
---

# TASK-003: Memory extraction pipeline

## Problem
Even if an agent has a memory store, memories only get there if something writes them. Developers
currently have to manually decide what to save after each turn, which is tedious and inconsistent.
An extraction pipeline that automatically parses conversation turns and writes relevant memories
back to the store lets agents self-update without any manual curation.

## Scope
- In: `ExtractionPipeline` class, `run(messages)` method, structured extraction via Claude API (tool use), write-back to `MemoryStore`, support for all three memory types
- Out: consolidation (deduplication/conflict resolution), embeddings, scheduling/background workers, real-time streaming, extraction from non-text modalities

## Acceptance criteria
- [ ] AC1: Given a conversation with a clear fact ("The database is PostgreSQL 15"), when I call `pipeline.run(messages)`, then at least one `SEMANTIC` memory containing that fact is written to the store
- [ ] AC2: Given a conversation describing an event ("We deployed v2.3 to production today"), when I call `pipeline.run(messages)`, then at least one `EPISODIC` memory is written to the store
- [ ] AC3: Given a conversation explaining a workflow ("To run tests: install deps, then pytest"), when I call `pipeline.run(messages)`, then at least one `PROCEDURAL` memory is written to the store
- [ ] AC4: Given a conversation with no extractable information (e.g. "Hello, how are you? Fine thanks"), when I call `pipeline.run(messages)`, then zero memories are written to the store
- [ ] AC5: Given the Claude API returning malformed JSON in the tool call, when `pipeline.run(messages)` is called, then `ExtractionError` is raised and no partial memories are written
- [ ] AC6: Given a stubbed Claude client, when `pipeline.run(messages)` succeeds, then `pipeline.run(messages)` returns a list of the `Memory` objects that were written
- [ ] AC7: Given any conversation, when `pipeline.run(messages)` is called twice with the same messages, then memories from both runs are in the store (no deduplication at this stage — that is TASK-004)

## API / interface changes

```python
@dataclass
class Message:
    role: str        # "user" | "assistant"
    content: str

class ExtractionPipeline:
    def __init__(self, store: MemoryStore, client: AnthropicClient) -> None: ...
    def run(self, messages: list[Message]) -> list[Memory]: ...  # raises ExtractionError

class AnthropicClient(Protocol):
    def extract_memories(self, messages: list[Message]) -> list[RawMemory]: ...

@dataclass
class RawMemory:
    memory_type: MemoryType
    content: str
    metadata: dict[str, str]
```

The real `AnthropicClient` calls `claude-sonnet-4-6` with a tool that returns structured memories.
Tests inject a `StubAnthropicClient` with deterministic responses — no real API calls.
New exception: `ExtractionError(reason)` in `src/agent_memory/exceptions.py`.

## Non-functional
- `anthropic` SDK is already a dependency
- Default model: `claude-sonnet-4-6`; configurable via constructor
- API key read from `ANTHROPIC_API_KEY` env var; never hardcoded
- Assumptions: messages list is non-empty; each message has non-empty content

## Design
_Filled in by the `planner` agent._

## Implementation plan
_Filled in by the `planner` agent._

## Review notes
_Filled in by the `reviewer` agent._
