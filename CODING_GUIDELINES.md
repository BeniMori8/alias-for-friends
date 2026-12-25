# Coding Guidelines

## Purpose and scope

These guidelines define how the team designs, writes, tests, and reviews code. They are language-agnostic, with a short Python appendix.

Repository structure, deployment procedures, operational runbooks, and research methodology are outside this document.

Rule levels:

- **MUST** — required. Deviations need explicit team approval.
- **SHOULD** — the expected default. Deviations need a concrete reason.
- **AVOID** — usually harmful; use only when the alternative is demonstrably worse.

## 1. Core engineering principles

- Prefer the simplest design that satisfies current, known requirements.
- Optimize for correctness, clarity, maintainability, and testability.
- Apply SOLID, DRY, KISS, and YAGNI pragmatically, not mechanically.
- Keep responsibilities cohesive and dependencies minimal.
- Prefer explicit behavior over hidden conventions or magic.
- Do not implement speculative flexibility, scalability, or reuse.
- Measure before optimizing performance.
- Treat AI-generated code exactly like human-written code.

## 2. Readability and naming

### MUST

- Use names that communicate intent and domain meaning.
- Use one term consistently for each domain concept.
- Name booleans as predicates, such as `is_valid`, `has_access`, or `should_retry`.
- Include units when ambiguity is possible, such as `timeout_seconds` or `size_bytes`.
- Remove dead code instead of commenting it out.
- Use the project's automatic formatter; style debates do not belong in reviews.

### SHOULD

- Use verbs for functions and nouns for classes and data types.
- Name collections in the plural.
- Prefer domain terms over vague names such as `data`, `item`, `object`, `helper`, or `manager`.
- Avoid abbreviations unless they are standard in the domain.
- Keep the main execution path easy to follow; prefer early returns over deep nesting when clearer.
- Replace meaningful magic values with named constants.

## 3. Comments and documentation

Code **SHOULD NOT** contain comments when naming, typing, structure, or decomposition can make it understandable.

Before adding a comment, first consider renaming, extracting a function, introducing a type, or simplifying the control flow.

Comments are justified only when they explain:

- A non-obvious domain rule or invariant.
- Why the straightforward implementation is incorrect.
- A necessary external workaround.
- An important performance, compatibility, or concurrency decision.
- Mathematical or algorithmic reasoning that code cannot express clearly.

Comments MUST explain **why**, not narrate **what** the code does. Workarounds and TODOs SHOULD reference tracking and removal criteria. Docstrings are required only when a public contract, side effect, failure mode, or complex algorithm is not already clear.

## 4. Functions and classes

- A function MUST perform one coherent operation at one abstraction level.
- Inputs, outputs, mutation, and important side effects MUST be explicit.
- Do not enforce arbitrary line limits; complexity and mixed responsibilities are the refactoring signals.
- Avoid long parameter lists and ambiguous boolean flags.
- Do not mutate arguments unless mutation is part of the clear contract.
- Separate deterministic computation from I/O when it improves clarity or testing.
- Use classes only when state and behavior genuinely belong together.
- Keep constructors lightweight and free from hidden I/O or heavy computation.
- Prefer composition over inheritance.
- Avoid classes containing only static methods; a module of functions is usually clearer.
- Prefer immutable data models when mutation provides no clear benefit.

## 5. Abstraction and complexity

- Every abstraction MUST represent a real responsibility, boundary, or variation.
- Start with direct code; extract an abstraction after the shared concept or variation is understood.
- An interface is justified when multiple implementations exist, a real external boundary needs isolation, or it materially improves testing.
- Do not add factories, generic frameworks, layers, or design patterns for hypothetical future needs.
- Accept limited duplication when the correct abstraction is unclear. DRY means avoiding duplicated knowledge, not all similar-looking code.
- Business logic SHOULD remain distinguishable from framework and infrastructure code.
- New architectural complexity MUST solve a concrete current problem.

Review complexity carefully when code contains deep nesting, many flags, long indirect call chains, unrelated responsibilities, or configuration-driven business behavior.

## 6. Types, contracts, and data models

- Shared and production-facing functions MUST declare clear input and output contracts.
- Optional values, failure cases, side effects, units, ordering, and mutability MUST be explicit where relevant.
- Types MUST reflect actual runtime behavior; do not use misleading annotations or casts to silence tools.
- Stable structured data SHOULD use an explicit model rather than an unstructured dictionary.
- External input MUST be validated at the system boundary before entering trusted logic.
- Validate structure, domain rules, and operational availability separately when they represent different failures.
- Avoid models where nearly every field is optional for convenience.
- Avoid generic context dictionaries passed through many layers.
- Shared contract changes MUST consider backward compatibility.

## 7. Error handling

- Never silently swallow failures.
- Catch only errors that can be recovered, retried, translated, enriched, or cleaned up after.
- Use specific error types and preserve the original cause when translating.
- Include actionable context without exposing secrets or sensitive payloads.
- Broad exception handling is allowed only at clear process boundaries, such as API, worker, job, or CLI entry points.
- Use `None` for normal absence, explicit result types for expected alternative outcomes, and exceptions when an operation cannot fulfill its contract.
- Retry only plausibly transient failures. Retries MUST be bounded, use appropriate backoff, and avoid duplicated side effects.
- Log a failure once at the layer that owns its handling; do not log and rethrow unchanged at every layer.
- Cleanup MUST occur reliably on success, failure, and cancellation.
- Batch behavior MUST explicitly be fail-fast, best-effort, or atomic. Partial failure must not appear as full success.
- Use assertions only for developer-controlled internal invariants, never for input validation or required production behavior.

## 8. State, resources, and concurrency

- Avoid global mutable state and hidden dependency registries.
- Make I/O, state mutation, caching, and persistence visible.
- Define ownership and lifecycle for files, connections, locks, processes, and background tasks.
- Release resources deterministically, including on failure.
- Synchronize shared mutable state and avoid unsafe check-then-act behavior.
- Retried or duplicated operations MUST not corrupt state.
- Bound concurrency, queues, retries, caches, and batch sizes.
- Do not block asynchronous execution with synchronous I/O.
- Propagate cancellation and shutdown signals correctly.
- Keep transactions and critical sections short; avoid holding locks during slow external I/O.
- Introduce concurrency only for a measured throughput or correctness requirement.

## 9. Dependencies and configuration

### Dependencies

- A new dependency MUST provide a concrete benefit over the standard library, an existing dependency, or a small maintainable implementation.
- Do not reimplement complex, security-sensitive, or standardized functionality merely to reduce dependency count.
- Evaluate maintenance, security, license, stability, compatibility, and transitive cost.
- Declare dependencies explicitly, install them reproducibly, and remove unused ones.
- Avoid multiple libraries solving the same problem without justification.
- Do not use undocumented third-party APIs.
- Isolate a dependency only when the boundary reduces meaningful coupling or improves testing; do not wrap every library automatically.
- Prefer ordinary constructor or function injection over service locators or dependency-injection frameworks.
- AI-generated changes MUST NOT add dependencies without explicit justification.

### Configuration

- Environment-specific values and secrets MUST NOT be hardcoded.
- Configuration MUST have explicit types, validation, units, safe defaults, and deterministic precedence.
- Load configuration through one controlled boundary rather than scattered environment lookups.
- Fail fast on missing, invalid, or contradictory required configuration.
- Production MUST NOT silently use unsafe development defaults.
- Keep fundamental business rules in code unless there is a genuine operational need for configuration.
- Temporary feature flags need ownership and removal criteria.

## 10. Testing

- New behavior MUST have tests proportional to its risk; bug fixes SHOULD include a regression test.
- Test observable behavior, important failures, boundaries, and invariants rather than private implementation details.
- Use unit tests for logic and integration or contract tests for real boundaries. Mocks alone do not verify integrations.
- Mock external boundaries, not every internal collaborator.
- Tests MUST be deterministic, independent, order-insensitive, and isolated from production services.
- Control time, randomness, identifiers, environment, filesystem state, and concurrency when relevant.
- Do not use arbitrary sleeps; wait for observable conditions with timeouts.
- Keep fixtures small and make important scenario data visible in the test.
- Coverage is a diagnostic signal, not the objective. Do not add meaningless tests to increase it.
- Flaky tests are defects and MUST be fixed, not repeatedly rerun.
- AI-generated tests based on the same assumptions as generated code are not independent proof of correctness.

## 11. Performance and security

### Performance

- Profile or measure before optimizing.
- Prefer appropriate algorithms, data structures, batching, and I/O patterns over micro-optimizations.
- Avoid unnecessary I/O, serialization, copies, network calls, and repeated computation.
- Stream or process large datasets incrementally when practical.
- Performance-sensitive changes SHOULD include representative benchmarks.
- Never trade correctness for performance without an explicit decision.

### Security

- Treat external input as untrusted and validate it at boundaries.
- Never commit, log, or expose secrets or sensitive data.
- Use parameterized queries and safe process APIs; avoid constructing commands through string concatenation.
- Avoid unsafe deserialization and dynamic code execution.
- Never implement custom cryptography.
- Authentication and authorization MUST fail securely.
- Security controls MUST NOT be disabled through convenient defaults.
- Known relevant dependency vulnerabilities MUST be upgraded, mitigated, or explicitly accepted.

## 12. AI-assisted development

- The developer remains responsible for understanding, reviewing, and maintaining every accepted change.
- Agents MUST inspect existing code and conventions before implementation.
- Complex changes SHOULD begin with a short plan and proceed in small, reviewable increments.
- Agents MUST NOT introduce unrelated refactoring, dependencies, abstractions, or compatibility layers without justification.
- Agents MUST NOT invent APIs or assume changing library behavior; verify against authoritative documentation.
- Generated code MUST pass the same formatting, typing, testing, security, and review gates as human-written code.
- Remove unnecessary generated comments, defensive branches, helpers, and speculative flexibility.
- Never provide secrets, sensitive production data, or unauthorized internal information to external AI tools.
- The resulting code MUST be maintainable without access to the generating conversation.

## 13. Definition of Done

A change is complete when:

- Its behavior and scope are clear.
- Naming, structure, types, and complexity follow these guidelines.
- Boundaries validate input and failure behavior is explicit.
- Dependencies and configuration changes are justified.
- Relevant success, failure, and regression tests pass.
- Formatting, linting, and type checks pass.
- No secrets, dead code, unnecessary comments, or unrelated changes remain.
- Security and performance were considered proportionally to risk.
- The author understands and can explain the implementation.
- Temporary workarounds have tracking and removal criteria.

## Python appendix

Unless a repository already uses equivalent standardized tooling, prefer:

- **Ruff** for formatting, imports, and linting.
- **Pyright** for static type checking.
- **pytest** for testing.
- A dependency vulnerability scanner in CI.

Production Python SHOULD use modern type hints. Avoid `Any` except at contained untyped boundaries. Use dataclasses for internal structured data, runtime-validation models at untrusted boundaries, `TypedDict` when dictionary representation is intentional, and enums for closed value sets.

Tool configuration SHOULD be minimal and shared between local development and CI. Suppressions MUST be narrow and justified; do not disable checks globally to solve isolated problems.
