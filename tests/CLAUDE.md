# tests/: test rules

Root `CLAUDE.md` still applies.

- Use pytest; async tests use `pytest-asyncio` with `asyncio_mode = "auto"`
- Each test file mirrors its `src/` counterpart: `tests/memory/test_store.py` → `src/agent_memory/memory/store.py`
- Test names start with the AC id they prove: `def test_AC1_...`
- No shared mutable state between tests; use `tmp_path` for SQLite databases
- No network calls in tests; mock or stub the Anthropic SDK
- Never use `pytest.mark.skip` or `pytest.mark.xfail` to paper over failures
