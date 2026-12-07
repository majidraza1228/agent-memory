# Specs

Every backlog ticket becomes a spec here before any code is written.

- Copy `_template.md` to `TASK-NNN-short-slug.md` (or run `/new-spec <idea>` in Claude Code).
- A spec is `ready` when every acceptance criterion is testable and scope "Out" is filled in.
- Status lives only in each spec's front-matter (`ready -> planned -> in_progress -> in_review -> done`);
  the SessionStart hook prints it.

| Ticket | Title | Status |
| --- | --- | --- |
| [TASK-001](TASK-001-memory-manager-core.md) | Memory Manager core store | ready |
| [TASK-002](TASK-002-semantic-tool-retrieval.md) | Semantic tool retrieval | ready |
| [TASK-003](TASK-003-memory-extraction-pipeline.md) | Memory extraction pipeline | ready |
