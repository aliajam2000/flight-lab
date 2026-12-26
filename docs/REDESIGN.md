# Flight Lab redesign brief

This is a planning aid, not an approved visual direction or a native migration plan. Use [AGENTS.md](../AGENTS.md) to assign work.

## Pick a boundary

The Academy can change how learners discover, compare and launch labs. Changing a hosted lab's instruments or mission rules requires its source or a separately scoped native implementation. Check the [registry](../js/core/registry.js) before promising either.

## Example first slice

A guest wants to practise radio navigation. Can they find Radial Hunter, understand what it teaches, launch it and return without mistaking launch history for completed training?

1. Record the current path on mobile and desktop, including keyboard focus and the return state.
2. Identify one point of confusion and sketch an alternative. Keep the objective and next action visible without requiring an account.
3. Compare both paths using the same task. Record wrong turns, whether the learner identified the subject, and what they think the platform saved.
4. Verify the launch destination and inspect progress before and after reload. A launch may update history but must not award competence.

## Before implementation

For each proposed slice, record the learner, decision, current friction, proposed change, out-of-scope work and observable pass condition. Include a failure or unavailable state. Check existing exports, guest access and smaller screens where affected. Keep proposed metrics separate from measured results.
