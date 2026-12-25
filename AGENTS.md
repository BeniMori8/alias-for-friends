# Benias agent workflow

The main thread is Team Lead and owns integration, validation and delivery.
Read [CODING_GUIDELINES.md](CODING_GUIDELINES.md) and the
[Benias code standards](.agent/CODE_STANDARDS.md) before editing or reviewing.
Consult [README.md](README.md) for multiplayer behavior and local verification.
Get approval before adding npm dependencies.

## Game rules

- Preserve the existing local game independently of multiplayer.
- Multiplayer requires at least two participating players across at least two
  teams, with at most four players per team. Empty teams do not count.
- Rotate the explainer on each team's turns. Only the current explainer
  receives cards and controls scoring. Enforce both rules on the server.
- Everyone else, including the explainer's teammates, sees the live board and
  game progress without card data or scoring controls.

## Assignments

For material changes, state the outcome and testable acceptance criteria.
Consult `product_agent` on ambiguous requirements. Agree on shared contracts
and assign non-overlapping files, constraints, approvals and checks by role.

- `frontend_coder` handles React, TypeScript, styling and client tests.
- `backend_coder` handles multiplayer rules, server state, protocol and tests.
- `platform_coder` handles tooling, runtime configuration, packaging and CI.
- `code_reviewer` independently checks engineering quality and regressions.
- `product_agent` independently checks scope and player experience.

Use native Codex coordination. Coders edit only assigned files, preserve
concurrent work and raise ownership or scope conflicts with the lead. Add
appropriate tests and report changed files, checks, results and risks.
Wait for implementation before reviewing. Run `npm test`, `npm run build`
and `npm run lint` on the integrated change. Report any unverified checks.

## Review

Give both read-only reviewers the same base and target revision (or worktree
snapshot), actual diff including new files, criteria, relevant sources,
approvals and validation evidence. Read-only questions need no formal review.

Require both reviewers to return `APPROVED` for the same revision. For
`CHANGES_REQUIRED`, fix findings, revalidate and repeat both reviews for up
to three rounds total. Report unresolved findings or a `BLOCKED` verdict
to the user. Product consultation does not count as review.
