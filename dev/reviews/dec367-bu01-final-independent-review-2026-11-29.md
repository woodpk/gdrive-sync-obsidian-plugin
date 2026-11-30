# DEC-367 BU-01 — Final Independent Reviewer Assessment

**Feature:** WS-05 / DEC-367 / BU-01 — Default-On Metadata Activation and Controlled Migration  
**Review type:** FINAL, independent blind-first software review  
**Verdict:** **PASS WITH MINOR FINDINGS — SOFTWARE ONLY**  
**Source branch:** `build/ws05/dec339-activation-migration-20261129`  
**Immutable qualified source:** `814da2169f342348d87e88f6a02c7f7b10eba7d8`  
**Qualified source tree:** `9bdb5c18907fcad8d963c2fd9c2c3337cda27f93`  
**Incoming handoff:** count 1, state commit `6cfd7c5f1c06bc5279da7d1ab55bb0c0d9e158a3`  
**Planning:** `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-activation-migration-2026-11-29.md`  
**Frozen blind review:** `dev/reviews/dec367-bu01-blind-source-review-2026-11-29.md`, published commit `17a43ecec2d1b1bd829f6ea8a2de61a09ad2ab67`.

## Scope and independence

This is the final assessment of **BU-01 only**. The subsequent D339-06 / BU-02 is outside scope and is not approved by this verdict. Pass 1 assessed neutral planning, controlling decision DEC-367, architecture, and immutable production source before tests, prior findings, Builder narrative, history, or PHX-CI material. The blind source assessment was frozen and published before Pass 2. Pass 2 reviewed authored tests and original PHX-CI evidence, without executing software validation. No implementation, tests, scripts, or evidence were edited.

## Source requirements and architecture

1. **ACT-01 default-on:** New settings default to verified metadata planning enabled with an explicit activation policy marker. Historical unversioned false is interpreted under the new default-on policy; an explicitly versioned false remains an opt-out. Malformed values fail closed.
2. **ACT-02 controlled migration:** The IndexedDB v1-to-v2 upgrade retains authoritative state and creates an additive `backup:inventory-v2` record using the same versionchange transaction. Unexpected authority, absent required state, and upgrade faults abort; existing v2 is not downgraded.
3. **ACT-03 pre-publication gate:** Runtime establishes the required schema before publishing the controller/scheduler and disposes a failed startup. Lifecycle serialization and stale initialization handling reduce incorrect publication across concurrent transitions.
4. **Architecture and rollback:** The disabled path uses existing-only behavior, explicit rollback survives reload, and paired identity/trusted authority checks are maintained. No live activation or physical migration was attempted.

## Authored test adequacy — ten families

| Family | Review of authored coverage |
| --- | --- |
| 1. Nominal activation | Fresh and historical default-on behavior, successful upgrade, planner selection |
| 2. Negative/malformed | Invalid policy marker/flag and missing or invalid migration authority reject |
| 3. State transitions | Enabled/disabled selection, startup gating, and explicit rollback |
| 4. Failure/retry | Blocked versionchange, injected upgrade faults, and successful later retry |
| 5. Interleavings | Suspended initializer, concurrent runtime transitions, late callback suppression |
| 6. Persistence/restart | Explicit opt-out survives restart; database backup survives upgrade |
| 7. Identity/trust | Pairing identity, authority bytes, device/vault consistency are checked |
| 8. Compatibility | Older v1 schema upgrades additively, preexisting backup retained, v2 remains v2 |
| 9. Architecture boundaries | Disabled mode avoids new migration; controller publication waits on schema |
| 10. Fail-closed behavior | Upgrade abort leaves v1 intact; failed activation does not publish runtime |

Principal evidence includes `tests/integration/dec339-indexeddb-real-browser-upgrade.test.ts`, `tests/integration/dec339-step5-gated-planner-cutover.test.ts`, `tests/adversarial/s09-g1-runtime-authority-interleavings.test.ts`, and lifecycle integration coverage. The real-browser IndexedDB suite is materially stronger than an in-memory mock for transactional abort, blocked upgrades, and retry. These families are assessed for relevance and adequacy, not claimed to be perfect or exhaustive.

## Original PHX-CI and candidate identity

**Run:** `ea8fc741-c671-49f5-bd78-245f18f45f9e`  
**Original evidence commit:** `eaeb0ea4b2618a5560ff16eabb28a6685e70e475`  
**Evidence path:** `dev/test-results/ea8fc741-c671-49f5-bd78-245f18f45f9e/result.json`

The original evidence identifies both `expectedHead` and `verifiedHead` as `814da2169f342348d87e88f6a02c7f7b10eba7d8` and the tree as `9bdb5c18907fcad8d963c2fd9c2c3337cda27f93`. It reports 13/13 stages PASS (exit code 0), 659/659 focused tests, and 1408/1408 native tests. The emitted `main.js` is reported as 1,103,217 bytes with SHA-256 `a833473ed188b0b97b560b53125daafc58e42a5e3352e6406326cad47e99efc6`. These are **reported original evidence results**, not Reviewer-executed validation.

## Minor findings and qualifications

- **M01 — Software-only confidence.** Browser-level simulated upgrade and adversarial tests do not constitute live-device migration, installation, promotion, or physical acceptance. Those actions require separate authorization.
- **M02 — Default-on change requires operator awareness.** Historic unmarked false settings become enabled by design under DEC-367. Explicit versioned false is honored; Builder should communicate the policy and rollback path during closeout.
- **M03 — Downstream artifact identity.** This BU-01 candidate changes shipping code. Prior S09 staging/identity bindings must not be treated as current for this candidate until separately regenerated and bound where required.
- **M04 — Scope and residual risk.** Provider visibility and pairing races remain relevant integration constraints. This review neither validates live provider behavior nor approves subsequent D339-06 / BU-02.

No blocking BU-01 source or test defect was established from the reviewed artifacts.

## Final disposition and required next owner

**PASS WITH MINOR FINDINGS — SOFTWARE ONLY** for the exact qualified BU-01 source and original PHX-CI evidence above. Return ownership to **BUILDER** for documented BU-01 software closeout, minor-finding acknowledgement, and separate planning/qualification of D339-06 / BU-02. This verdict authorizes no live migration, deployment, promotion, release, master integration, or execution of validation by the Reviewer.
