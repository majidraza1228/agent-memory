# agent-memory

A Python library for **memory-first agent architecture** — giving AI agents the ability to remember, learn, and reason across sessions.

Built and maintained through the [Software Factory](https://github.com/majidraza1228/software-factory) spec-driven pipeline.

---

## Architecture at a glance

### Agent memory loop

```mermaid
flowchart TD
    Start([Session starts]) --> WB[Write-back Pipeline\nloads relevant memories]
    WB --> SR[Semantic Tool Index\nretrieves top-k tools]
    SR --> AC["Agent Context\n(memories + focused tools)"]
    AC --> AT[Agent runs turn]
    AT --> CM[Conversation messages]
    CM --> EP[Extraction Pipeline\nparses new facts & events]
    EP --> CP[Consolidation Pipeline\nmerges duplicates, resolves conflicts]
    CP --> MS[(Memory Store\nSQLite)]
    MS --> WB

    style MS fill:#2d6a4f,color:#fff
    style AC fill:#1d3557,color:#fff
    style AT fill:#457b9d,color:#fff
```

### Memory types

```mermaid
graph LR
    MS[(Memory Store)] --> E[🗓 Episodic\nWhat happened & when\n\n'User asked me to refactor\nauth on Dec 3']
    MS --> S[📚 Semantic\nFacts & knowledge\n\n'DB uses PostgreSQL 15,\nschema in db/schema.sql']
    MS --> P[⚙️ Procedural\nSkills & workflows\n\n'To deploy: make build,\npush ECR, kubectl rollout']
```

### Semantic tool retrieval — why it matters

```mermaid
graph TD
    subgraph without ["❌ Without agent-memory (80 tools)"]
        A80[All 80 tools dumped\ninto context window]
        A80 --> CT1["Context usage ~55%\nbefore user even speaks"]
    end

    subgraph with ["✅ With agent-memory (top-k retrieval)"]
        Q[Task query] --> SI[Semantic Tool Index]
        SI --> TK["Top 4 relevant tools\nretrieved by embedding"]
        TK --> CT2["Context usage ~15%\nmore room for reasoning"]
    end
```

### Pipelines

```mermaid
sequenceDiagram
    participant U as User
    participant A as Agent
    participant EP as Extraction Pipeline
    participant CP as Consolidation Pipeline
    participant MS as Memory Store
    participant WB as Write-back Pipeline

    U->>A: Start session
    WB->>MS: Query relevant memories
    MS-->>WB: Top-k memories
    WB->>A: Inject into context

    A->>A: Run turn (focused tools + memories)
    A-->>U: Response

    A->>EP: Conversation messages
    EP->>EP: Extract facts, events, skills
    EP->>MS: Write new memories

    MS->>CP: Trigger consolidation
    CP->>CP: Merge duplicates\nResolve conflicts\nPrune stale
    CP->>MS: Updated memories
```

---

## Why this exists

Stateless agents forget everything when a conversation ends. That forces users to re-explain context every session, prevents agents from improving over time, and makes long-horizon tasks (days-long research, ongoing projects, iterative debugging) impossible.

`agent-memory` solves this by giving agents a **persistent memory layer** and a **semantic tool retrieval system** that scales without bloating the context window.

---

## What it builds

### 1. Memory Manager

A typed store for three categories of agent memory:

| Memory type | What it holds | Example |
|---|---|---|
| **Episodic** | Events and interactions (what happened, when) | "User asked me to refactor the auth module on Dec 3" |
| **Semantic** | Facts and knowledge (what is true) | "The database uses PostgreSQL 15, schema is in `db/schema.sql`" |
| **Procedural** | Skills and workflows (how to do things) | "To deploy: run `make build`, push to ECR, then `kubectl rollout`" |

Memories are stored in SQLite (local, zero-ops) with a clean interface so you can swap in Postgres or a vector DB later.

### 2. Semantic Tool Retrieval

Agents today get a flat list of every available tool — which burns tokens and confuses the model when there are more than ~20 tools.

This library indexes tools by embedding their descriptions, then retrieves only the **top-k most relevant tools** for the current task. An agent working on a file task gets file tools; an agent doing web research gets search tools. The context window stays small regardless of how many tools you have.

### 3. Memory Pipelines

Three automated pipelines that run after each agent turn:

- **Extraction** — parse the conversation, identify new facts/events/skills, write them to the store
- **Consolidation** — merge duplicate memories, resolve contradictions, prune stale entries
- **Write-back** — load relevant memories into context at the start of each new session

Together these make the agent autonomously update what it knows over time, without any manual intervention.

---

## How it helps developers

**Problem: you're building an agent and it keeps forgetting things.**

```python
# Without agent-memory: every session starts blank
agent = Agent(tools=ALL_TOOLS)  # context already half-full
response = agent.run("Continue the refactor we started yesterday")
# → "I don't have context about a previous refactor."
```

**With agent-memory:**

```python
from agent_memory import MemoryManager, SemanticToolIndex, ExtractionPipeline

# Load relevant memories from past sessions
memory = MemoryManager.load(session_id="user-123")
context = memory.recall(query="refactor auth module", top_k=5)

# Retrieve only the tools this task needs
tool_index = SemanticToolIndex.from_registry(ALL_TOOLS)
tools = tool_index.retrieve(query="refactor Python code", top_k=8)

agent = Agent(tools=tools, context=context)
response = agent.run("Continue the refactor we started yesterday")
# → Picks up exactly where it left off, with focused tools.

# After the turn, extract and save what was learned
pipeline = ExtractionPipeline(memory)
pipeline.run(conversation=response.messages)
```

### Key developer benefits

| Benefit | How |
|---|---|
| **Persistence across sessions** | SQLite-backed store survives restarts; load memories by user/project/session ID |
| **Smaller context window** | Semantic retrieval sends ~8 tools instead of 80; recall sends ~5 memories instead of hundreds |
| **Self-improving agents** | Extraction pipeline automatically updates the store after each turn — no manual curation |
| **Pluggable storage** | `MemoryStore` is an interface; swap SQLite for Postgres, Redis, or a vector DB without changing your agent code |
| **Works with any agent framework** | Plain Python — no dependency on LangChain, CrewAI, or any specific orchestrator |
| **Typed and strict** | Full mypy strict types; every memory is a typed dataclass, not a raw dict |

---

## Project structure

```
src/agent_memory/
├── memory/          # MemoryStore interface + SQLite + in-memory implementations
├── retrieval/       # SemanticToolIndex: embed, index, query
├── pipelines/       # Extraction, consolidation, write-back
└── agent.py         # Top-level Agent that wires everything together

tests/               # pytest; each test mirrors its src counterpart
specs/               # One spec per feature (factory pipeline: plan → build → review)
docs/                # Backlog, Slack approvals setup
```

---

## Getting started

**Requirements:** Python 3.11+, an Anthropic API key.

```bash
git clone https://github.com/majidraza1228/agent-memory.git
cd agent-memory
pip install -e ".[dev]"
cp .env.example .env   # add your ANTHROPIC_API_KEY
```

Run the test suite:

```bash
pytest
```

Run the full quality gate (what CI runs):

```bash
npm run verify   # secret scan + ruff + mypy + pytest
```

> The factory scripts use Node.js (ships with Claude Code). The app itself is pure Python.

---

## Development workflow

This repo uses the **Software Factory** pipeline — every feature goes through a spec before any code is written.

```
/new-spec <idea>       → write a spec with testable acceptance criteria
/ship-ticket specs/TASK-NNN-*.md  → plan → test (red) → build (green) → review → PR
/parallel-tickets TASK-002 TASK-003  → run multiple tickets at once
```

### Guardrails (enforced automatically)

- Secrets in code → blocked before the edit lands
- Weakening lint/type/coverage config → blocked
- Tests skipped → blocked
- Force push to main → blocked
- No spec + src change → CI fails

See `CLAUDE.md` for the full conventions.

---

## Backlog

| # | Ticket | Status |
|---|--------|--------|
| TASK-001 | Memory Manager: core store for episodic, semantic, procedural types | not yet specced |
| TASK-002 | Semantic tool retrieval: embed tools, retrieve top-k by query | not yet specced |
| TASK-003 | Memory extraction pipeline: parse turns, write back to store | not yet specced |

---

## Slack approvals (optional)

Run the factory remotely — Claude posts approval requests to Slack and you reply from your phone. See `docs/SLACK-APPROVALS.md` for the 10-minute setup.

---

## License

MIT
