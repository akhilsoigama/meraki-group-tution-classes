# Claude Agent Instructions

> **MANDATORY:** Claude agents MUST strictly adhere to all rules defined in [AGENTS.md](file:///f:/system-design/AGENTS.md).

## Critical Restrictions
- **Zero Database Deletions:** Never execute any command, migration, or query that drops, truncates, or deletes database records, tables, or schemas under any circumstances.
- **Human-Only Git Policy:** Never execute mutating Git commands (`git commit`, `git push`, `git add`, `git reset`, `git rm`). All Git write operations are strictly reserved for the human user. Only read-only queries (e.g., `git status`) may be used when necessary.
- **Absolute Permission:** Never execute commands, modify, create, or delete files without explicit human sign-off ("OK", "Go", or "Approved").
- **Required Response Format:** Strictly follow Rule 13 from [AGENTS.md](file:///f:/system-design/AGENTS.md) before proposing any action.
