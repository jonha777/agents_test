# Multi-System Knowledge Namespace Isolation

## Goal

Make every system-owned knowledge asset, contract, test scenario, and execution context visibly and structurally attributable to one business system. The system prefix is the canonical `systemKey`: `hyy` for 慧运营 and `fz` for 分享系统.

This change improves human readability and prevents cross-system retrieval by requiring both a namespace path and structured metadata. It does not create separate databases or storage buckets in this phase.

## Naming Rules

- `systemKey` is lowercase ASCII, globally unique, stable, and independent of display names.
- System-owned assets live under `knowledge/systems/<systemKey>/`.
- System-owned filenames begin with `<systemKey>_`.
- `global/` is reserved for explicitly cross-system knowledge and is not a fallback for system assets.
- `projectId` and `domainId` remain separate fields. For example:
  - 慧运营: `systemKey=hyy`, `projectId=operations`, `domainId=inspection`.
  - 分享系统: `systemKey=fz`, `projectId=fz-platform`, `domainId=share`.

## Target Layout

```text
knowledge/
  systems/
    hyy/
      sources/
      extracted/
      approved/
      evaluations/
      quarantine/
      manifests/
    fz/
      sources/
      extracted/
      approved/
      evaluations/
      quarantine/
      manifests/
  global/
    sources/
    approved/
```

Examples:

```text
knowledge/systems/hyy/sources/hyy_openapi_test_20261201.json
knowledge/systems/hyy/approved/hyy_inspection_rules_v1.md
knowledge/systems/fz/sources/fz_openapi_pre_20261201.yaml
```

## Contract Changes

Knowledge items and runtime messages require `systemKey` in addition to `projectId` and `domainId`. A source manifest requires:

```yaml
systemKey: hyy
systemName: 慧运营系统
projectId: operations
domainId: inspection
environment: test
knowledgeVersion: v1
sourceId: hyy-openapi
status: approved
contentHash: sha256:...
relativePath: systems/hyy/sources/hyy_openapi_test_20261201.json
```

The manifest validator enforces:

- `systemKey` matches `^[a-z][a-z0-9-]*$`.
- `relativePath` starts with `systems/<systemKey>/` for system-owned assets.
- The basename starts with `<systemKey>_`.
- `systemKey`, `projectId`, and `domainId` are non-empty.
- `environment` and `knowledgeVersion` are present for executable or approved assets.

## Runtime and Retrieval Boundaries

- Knowledge retrieval APIs require `systemKey`, `projectId`, `domainId`, and `knowledgeVersion`.
- Filtering is performed at the service boundary, not only in prompts or caller-side code.
- A cross-system query is rejected unless it explicitly targets `global` assets.
- Test execution context carries `systemKey` and rejects a scenario whose system differs from the selected project.
- The ingest command requires `--system` and derives the destination namespace and filename prefix from it.

## Migration

There are currently no user knowledge files under the top-level `knowledge/{sources,extracted,evaluations,quarantine}` directories. Create the namespaced directories and keep `.gitkeep` files in each expected leaf directory. Existing generated API snapshots under `docs/` remain documentation artifacts until a system-specific source manifest is created; they are not silently reclassified as approved knowledge.

## Testing and Acceptance

- Contract schemas reject knowledge items and runtime messages without `systemKey`.
- Ingest tests reject a missing or unknown `--system` and produce an `hyy_` or `fz_` prefixed manifest path.
- Namespace validation rejects a path or filename belonging to another system.
- Retrieval tests prove that `hyy` queries cannot return `fz` assets.
- Existing lint, typecheck, build, unit, Python, domain, and fake-service integration gates continue to pass.
- The implementation remains a scaffold: no production credentials, real business adapter, or separate storage bucket is introduced.
