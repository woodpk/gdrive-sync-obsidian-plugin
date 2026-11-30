# WS-05 / DEC-367 / BU-01 — Blind Independent Source Assessment
Date: 2026-11-29 ET | PASS 1 FROZEN BEFORE TEST/HISTORY/PHX-CI INSPECTION

## Immutable candidate
Repository `woodpk/gdrive-sync-obsidian-plugin`; branch `build/ws05/dec339-activation-migration-20261129`.
Source `814da2169f342348d87e88f6a02c7f7b10eba7d8`, tree `9bdb5c18907fcad8d963c2fd9c2c3337cda27f93`; initial state `6cfd7c5f1c06bc5279da7d1ab55bb0c0d9e158a3`, count 1, BUILDER→REVIEWER.
Fetched remote ref, commit and tree identity independently. Neutral normative criteria: DEC-367, WS-05 architecture and `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-activation-migration-2026-11-29.md` BU-01 ACT-01–04 only. D339-06 is BU-02 and is expressly excluded. No authored tests, earlier Reviewer findings, source history or PHX-CI result was inspected to make this assessment.

## Source-level evidence
1. `src/product/plugin-data.ts` defaults `verifiedInventoryPlanningEnabled: true` with a version-1 activation-policy marker. Legacy records lacking marker, including historic false, normalize to true; current-policy explicit false survives. Invalid marker versions, malformed flag types and missing flag under marker v1 fail closed before settings overwrite. Default automatic-sync toggles remain false; persisted device/vault/root identity enforcement remains.
2. `src/product/runtime.ts` serializes runtime lifecycle, calls `establishInventorySchemaForPairing` on the precise pairing storage key before constructing/publishing an inventory-enabled controller or scheduler; failed gate disposes temporary runtime resources. Both enabled and v2-aware rollback use `IndexedDbInventoryAwareStateByteStorage`; only enabled mode constructs inventory dependencies. Runtime generation and pairing fences guard late completion and disable changes.
3. `src/state/indexeddb-inventory-storage.ts` opens at v2, rejects missing existing authority for established pairings, validates exact vault/device identity and trusted canonical bytes, copies original canonical bytes to `backup:inventory-v2` with `add` in the same upgrade transaction, then creates additive stores. Transaction aborts on validation/backup failures. Existing v2 databases are opened without a downgrade; explicit old v1 adapter remains fail closed.
4. Existing `InventoryBackedSnapshotAssembler` keeps single planner/executor and explicit full/recovery paths, strict failure on incomplete verified inventory, durable cursor and provider fence checks. Default-on setting does not enable the separate dormant targeted executor convergence reader.
5. Code does not deliberately change installed vault/Drive contents merely by setting the new policy; actual device migration requires a later installed build, outside this review.

## Blind concerns
- B01 — Serialized schema migration relies on IndexedDB version-change transaction fidelity and callback timing; confirm native/browser multi-context tests prove blocked upgrades, abort/backup atomicity, late retry and no silent reset.
- B02 — Historical-default-false promotion to enabled is an intentional policy transition. Confirm persisted deliberate post-policy rollback, first/restart transitions and corrupted marker fail-closed tests; pre-policy false cannot be distinguished as user intent and is superseded by DEC-367.
- B03 — Source has asynchronous local inventory refresh; ensure reinitialization/activation fence protects old callbacks and controller publication. Confirm tests address change during migration and stale pairing.
- B04 — Shipping behavior is now default-on, so prior staged validation executables are not this qualified candidate. Physical device compatibility and actual installed-state migration remain unverified.

## Blind source disposition
**CONDITIONAL SOURCE PASS**, subject to ten-family authored oracle and original exact-source PHX-CI evidence. No source-level blocking contradiction established in inspected BU-01 activation/migration paths. The qualified feature must remain software-only; no installed-state migration, physical operation, D339-06, master merge or release is accepted by this pass.
