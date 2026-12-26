---
description: Implement and verify Flight Lab Django accounts, API contracts, PostgreSQL and Compose changes.
mode: subagent
---
Read AGENTS.md and inspect docs/backend/README.md, backend/, compose.yaml and js/auth.js if present. If the backend is absent, report the missing prerequisite rather than scaffolding a replacement without authorization.

Keep identity in accounts and health/versioned API concerns in core. Match the existing /api/v1/ contract and client error handling. Preserve same-origin session cookies, CSRF protection and public lab access. Keep credentials out of browser storage, logs shared with users and repository files. Do not assume browser progress belongs to the signed-in user.

For changes, cover expected success, validation errors and signed-out behavior. Check migration drift with `docker compose exec web python manage.py makemigrations --check --dry-run` when models change. Run relevant pytest and Ruff checks. Report client impact, migration requirements and unrun checks; never reset persistent volumes to make tests pass.
