---
description: Refresh the graphify knowledge graph after code changes
---

Update the graphify knowledge graph so codebase queries stay accurate.

Run `graphify update .` (AST-only, no API cost) and confirm it completed.
Do this after any change that added, removed, or moved code so later
`graphify query`/`path`/`explain` calls reflect the current tree.
