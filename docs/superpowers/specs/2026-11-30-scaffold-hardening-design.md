# Scaffold Hardening Design

## Goal

Harden the test-platform scaffold before connecting a real business system. This work makes quality gates truthful, prevents contract data loss, replaces false-positive E2E claims with explicit scaffold and fake-service coverage, and improves local runtime reliability. It does not implement a real business adapter.

## Scope and Order

1. Quality gates: add real build/lint/test coverage, include Python checks, and make missing workspace filters fail.
2. Contracts: extend the scenario DSL, reject unknown fields, add execution metadata, and validate domain references and JSON contracts.
3. Test honesty: rename the current stub flow as scaffold coverage and add a deterministic fake HTTP service test for success and failure paths.
4. Runtime reliability: add explicit Control Plane routing, workflow status/error boundaries, Knowledge Agent manifest semantics, and Compose health checks/pinned images.

## Design Decisions

- Use Zod as the TypeScript runtime source of truth and keep JSON Schema for cross-service payloads.
- Require `schemaVersion` and `correlationId` on executable scenarios and cross-service messages.
- Preserve unknown-field rejection at the scenario and domain-plugin boundaries so schema drift fails early.
- Keep executor interfaces dependency-injected; use a small in-process fake service for integration tests rather than requiring Docker or a real business environment.
- Keep current Stub/Mock executors, but expose them only through an explicitly named scaffold test.
- Do not add persistence or real Temporal orchestration in this hardening pass; return explicit scaffold statuses and validate inputs at the boundary.
- Pin local infrastructure image versions and add health checks without introducing production credentials.

## Acceptance Criteria

- Root build, lint, TypeScript tests, Python tests, domain validation, and contract validation execute real checks.
- Missing workspace targets cause a non-zero command result.
- Scenario parsing preserves `preconditions`, validates metadata, and rejects unknown fields.
- Domain validation checks referenced files and parses the settlement OpenAPI document.
- The scaffold test is not named or reported as E2E; fake-service integration covers a successful request and a failed assertion.
- Control Plane distinguishes health from unknown routes and returns correlation metadata.
- Compose services have pinned versions and health-gated dependencies.

