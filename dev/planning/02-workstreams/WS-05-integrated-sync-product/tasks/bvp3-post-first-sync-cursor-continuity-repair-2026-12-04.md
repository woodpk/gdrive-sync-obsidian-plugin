# BVP-3 — First-sync to subsequent synchronization cursor continuity repair

> [!IMPORTANT]
> **OWNER SUSPENSION — EFFECTIVE 2026-12-04:** This repair is **PAUSED** under the **BRAIN PROJECT-WIDE TEMPORARY SUSPENSION** while the Owner evaluates a potentially higher-quality approach to the underlying problem. **DO NOT EXECUTE R3 PHX-CI, MODIFY CODE, TEST, REVIEW, MERGE, INSTALL, OR RUN PHYSICAL BVP-3.** The R3 source is unqualified; previous instructions and pending work below are historical, not execution authorization. Resume only after explicit new Owner direction. See [project-wide suspension](../../../PROJECT-TEMPORARY-SUSPENSION-2026-12-04.md).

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

- Reuse the existing canonical Changes reader and the atomic inventory-authority/active-generation CAS writer; no competing cursor store and no metadata inventory bypass. A complete Changes batch from the saved canonical cursor must end at the exact verified full-census input AND terminal horizon before it may be durably learned in the same publication transaction. Preexisting unreduced learned batches remain blocked.
- Keep the original `preserveCanonicalCursor` guard intact.
- Never treat failed or incomplete Changes as empty; no fallback to silently trusting a new full-scan cursor.
- Preserve all existing BASE mappings, remote IDs, operation journal, per-device identifiers, and conflict/deletion safeguards.
- Do not change Google OAuth scopes, installed plugin files, real Drive content, BVP physical dispatch, master, release, or integration.
- No GitHub Actions; software qualification occurs through the pinned repository-controlled local PHX-CI PowerShell script, with complete evidence and later independent blind Reviewer assessment.

## Focused regression coverage

Native production composition and IndexedDB transaction tests in `tests/integration/dec339-final-provider-composition.test.ts` and `tests/integration/dec339-indexeddb-transaction-integration.test.ts` include:

1. First sync, provider Changes horizon progression, controller disposal/recreation, next manual plan, durable cursor learning before inventory publication, and normal convergence without a remote rewrite.
2. Identical setup with inaccessible Changes feed: no plan, no cursor advance, no remote mutation.
3. Atomic baseline plus complete contiguous Changes: same-transaction canonical cursor, active manifest, and retained learned batch; rejection of missing/unrelated/horizon-drift evidence and preexisting unreduced history.
4. A subsequent second restart without another remote modification must still plan normally.

Qualification record: **R1 BLOCKED** after TypeScript typecheck failure; **R2 BLOCKED** after six failing tests in the full 1,415-test suite (including four existing regression tests); both original PHX-CI evidence sets are immutable in `dev/test-results/`. R3 atomic publication correction remains **NOT EXECUTED**. Qualification can only be established by a fresh local pinned PHX-CI run, followed by original evidence inspection. Passing regression tests alone does not establish PHX-CI PASS, reviewer acceptance, physical test success, or release authorization.
