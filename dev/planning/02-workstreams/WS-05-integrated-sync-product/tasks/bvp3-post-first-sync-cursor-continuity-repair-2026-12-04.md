# BVP-3 — First-sync to subsequent synchronization cursor continuity repair

**Owner direction:** 2026-12-04 — proceed with the narrowly scoped corrective build.
**Repository:** `woodpk/gdrive-sync-obsidian-plugin`
**Correction branch:** `fix/bvp3-firstsync-inventory-continuity-20261204`
**Parent:** accepted software-only BVP6 controller-binding branch HEAD `165eeb6a6b0647f352453bffbfbf6fb6a163b5d4`.
**Installed evidence source:** `177b4ab42e3ed730efad902997456aa0aa62387c`, Obsidian `0.1.20-bvp.6` (not modified by this task).

## Reproduction and acceptance oracle

On the isolated BVP-3 Windows Obsidian vault, an owner-authorized first manual sync uploaded one Markdown canary and three allowlisted configuration files. Each had a completed production-history record; the canary was independently confirmed on the isolated Drive root with matching SHA-256. After restarting Obsidian, invoking Sync now produced the status `recovery-required` with reason:

`verified inventory rebuild failed: rebaseline-would-advance-canonical-cursor-without-learned-changes`

The owner-supplied full diagnostic bundle established saved canonical authority `trusted`, state revision `state:22`, a present Changes cursor, zero learned remote batches, zero outstanding intents, zero local transactions, four converged mappings, and an otherwise successful prior run. The failing attempt was at planning, before preview or any mutation. Do not infer an incomplete earlier upload.

Required behavior: after a reviewed initial sync and restart, ordinary inventory-backed planning must either durably prove the exact intervening Changes cursor continuity before rebuilding its verified metadata inventory, or fail closed without advancing canonical state or authorizing mutation. Any completed publication must use the fresh post-learning persistence/generation fence.

## Narrow implementation boundaries

- Reuse the existing canonical Changes reader and durable Changes batch/authority CAS writer; no competing cursor store, no metadata inventory bypass.
- Keep the original `preserveCanonicalCursor` guard intact.
- Never treat failed or incomplete Changes as empty; no fallback to silently trusting a new full-scan cursor.
- Preserve all existing BASE mappings, remote IDs, operation journal, per-device identifiers, and conflict/deletion safeguards.
- Do not change Google OAuth scopes, installed plugin files, real Drive content, BVP physical dispatch, master, release, or integration.
- No GitHub Actions; software qualification occurs through the pinned repository-controlled local PHX-CI PowerShell script, with complete evidence and later independent blind Reviewer assessment.

## Focused regression coverage

Native production composition tests in `tests/integration/dec339-final-provider-composition.test.ts` include:

1. First sync, provider Changes horizon progression, controller disposal/recreation, next manual plan, durable cursor learning before inventory publication, and normal convergence without a remote rewrite.
2. Identical setup with inaccessible Changes feed: no plan, no cursor advance, no remote mutation.

Qualification remains **NOT RUN** until the local pinned PHX-CI run completes and original immutable evidence is inspected. Passing regression tests alone does not establish PHX-CI PASS, reviewer acceptance, physical test success, or release authorization.
