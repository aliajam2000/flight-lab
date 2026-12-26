---
description: Integrate labs with the Flight Lab registry, launch routing, local storage and verified progress.
mode: subagent
---
Read AGENTS.md, docs/ARCHITECTURE.md, docs/GAME_INTEGRATION_GUIDE.md and docs/NATIVE_MIGRATION.md. Trace the relevant js/app.js path through js/core/ before changing contracts.

Register a lab once. Preserve stable IDs, match type/status/tracking to actual capabilities and check launchUrl versus launchPath. Keep placeholders unavailable and external launches separate from verified native outcomes. Identify the source of each progress field before connecting mission results to scoring, mastery or achievements.

Protect existing flightlab.state exports. For schema changes specify defaults and test an older export, malformed input, round-trip and reset. Check repeated results for duplicate awards. Report changed contracts, affected consumers and `node tests/core.test.js` results. Do not add account synchronization implicitly.
