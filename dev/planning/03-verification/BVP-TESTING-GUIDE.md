# BRAIN testing guide: simulated iPhone vs. real devices

**Read this first when deciding what to test next.**  
**Updated:** December 3, 2026  
**Applies to:** BRAIN Verification Platform (BVP), WS-07, including the current `0.1.20-bvp.6` validation build.

> **In one minute:** Most synchronization logic has already been tested automatically using the existing Windows-hosted virtual devices. **Do not rerun those suites just because we are now testing in Obsidian.** Use the isolated Windows BVP vault for the real Windows/Google Drive behavior that simulation cannot prove. **A real iPhone is deferred under Owner decision DEC-347**; use one only for the remaining **genuinely iOS-specific** evidence after a separate explicit Owner authorization. Do not pretend the simulator is the iOS operating system.

## At-a-glance progress

| Area | Status today | What that means |
| --- | --- | --- |
| **Automated source and BVP tests** | **COMPLETED — PASS** | Current `.6` source: 665/665 BVP, 1,413/1,413 product, 13/13 verification stages; historical 107/107 direct deterministic tests are separately recorded |
| **Windows BVP-3 installation and pairing** | **SET UP — owner observed** | Three installed release files hash-verified; isolated Drive root created; plugin reports `idle-ready`. **No sync test has passed yet** |
| **S09A physical acceptance** | **NOT COMPLETE** | Real Windows+iOS device-bound evidence, original S09A acceptance and separate authorizations remain open |
| **S09B–S09E real-platform checks** | **NOT STARTED** | Do not mistake passing simulation for live sync, real network/device lifecycle or mobile evidence |
| **Real iPhone** | **DEFERRED** | DEC-347 requires a separate explicit Owner decision before actual mobile testing |

**How to use this document:** Scroll to **[Section 2 — completed test checkboxes](#2-test-progress-checklist)** and **[Section 3 — remaining test checkboxes](#3-the-actual-plan-what-goes-where)**. A checked item means **the specifically stated evidence exists**; it does not make every parent phase PASS. Every unchecked real-device item remains pending, not failed.

## 1. Three kinds of proof — and what they really mean

| Label | What it tests | What it cannot prove |
| --- | --- | --- |
| **SIMULATED** | Production planner, executor and synchronization-state logic against the BVP's virtual local/remote devices; conflicts, retries, crash/recovery, safety, metadata and faults | Actual Obsidian iOS app, Apple storage APIs, browser-based mobile OAuth, iOS suspension, actual Google service behavior |
| **WINDOWS LIVE** | The plugin installed in Windows Obsidian; real Windows files, real Google authentication/Drive, real plugin and Windows lifecycle | That the same code and behavior work in iOS Obsidian |
| **IPHONE LIVE** | Actual iPhone/iOS Obsidian installation, independent OAuth, iOS vault adapter/storage, iOS lifecycle, constrained mobile behavior, and cross-device effects involving that device | Every possible semantic permutation: deterministic evidence remains the primary proof for those |

**Key distinction:** BVP's “simulated iPhone” is a *logical device in a deterministic virtual world*. It is **not** an iPhone or an iOS emulator. A registered `live` scenario is **not automatically runnable in the simulator**. Check the mode and actual runner before claiming coverage.

## 2. Test progress checklist

**Legend:** `[x]` = completed for the **exact source and kind of evidence shown**; `[ ]` = still pending, blocked, deferred, or not established. **“Completed automatically” is not “completed on a real iPhone.”** Evidence links are attached below; individual tests remain in the original machine-readable results. To keep this checklist human-readable, a single checkbox represents an established test group, not hundreds of repeated one-line test cases.

### A. Automated testing — completed, do not rerun routinely

**Exact `0.1.20-bvp.6` software run (December 2, 2026)** — [full original report](../../test-results/ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca/result.md) · [machine-readable evidence](../../test-results/ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca/result.json):

- [x] **Complete BVP automated suite:** 665/665 tests PASS.
- [x] **Complete product automated suite:** 1,413/1,413 tests PASS.
- [x] **All 13 source-qualification stages:** PASS; source `177b4ab42e3ed730efad902997456aa0aa62387c`.
- [x] **Independent review** of the `.6` version correction: PASS WITH MINOR FINDINGS — accepted for **software scope** ([final review](../../reviews/s09-prerelease-manifest-consistency-20261202-review-brain-12-final.md)).
- [x] **S06A —** initialization, initial and one-sided sync rules (deterministic).
- [x] **S06B —** text merge, true conflict, binary conflict, delete-versus-modify rules (deterministic).
- [x] **S06C —** delete/absence, stale devices, clock skew and unreadable paths (deterministic).
- [x] **S06D —** move/rename identity, invalid paths and collisions (deterministic).
- [x] **S06E —** excluded/protected files, unknown binaries and empty folders (deterministic).
- [x] **S07A —** crash-order, commit and ambiguous-effect safety (deterministic).
- [x] **S07B —** corrupted/incompatible state, cursor, root and remote-listing recovery (deterministic).
- [x] **S07C —** device authority, cloning/restoration and cancellation (deterministic).
- [x] **S07D —** upload/download integrity and retry/failure semantics (deterministic).
- [x] **S07E —** quota/disk, destructive safety, protected configuration and lifecycle faults (deterministic).
- [x] **S08 —** automated validation infrastructure, artifact/relay/controller and runtime-boundary tests within the focused BVP suite.
- [x] **S09A readiness *software* tests —** simulated responses, guarded dispatch, identity matching and failure handling; **no actual iPhone was tested** ([STATE](../../state/current-state.yaml)).

**Additional already completed direct BVP operations (November 28, 2026)** — these are **earlier exact-source** results, not a new `.6` run:

- [x] **DEC-339 metadata continuity and simulated multi-device lifecycle:** 25/25 PASS ([result](../../research/bvp-operational-runs/30455216137b4a808365e2c68dca78e2/dec339-metadata-continuity-result.json)).
- [x] **S07 recovery/safety/scale including S07F:** 82/82 PASS ([result](../../research/bvp-operational-runs/30455216137b4a808365e2c68dca78e2/s07-fault-recovery-safety-result.json)). 
- [x] **107/107 direct deterministic tests overall:** original results reconciled; **no real Google service or iOS runtime was used** ([assessment](../02-workstreams/WS-05-integrated-sync-product/tasks/dec339-direct-bvp-operational-assessment-2026-11-28.md)).

### B. BVP-3 Windows test-vault setup — completed observations, **not** a physical test-suite PASS

- [x] **Fresh Windows vault prepared:** `D:\\~TESTING\\bvp-3` with no copied old pairing/relay/database settings (December 3 owner-provided setup output).
- [x] **Installed `.6` release files verified:** `main.js`, `manifest.json`, `build-identity.json`; all three installed SHA-256 checks PASS (owner-provided PowerShell log, `C:\\Temp\\brain-bvp3-setup-20261203\\bvp3-setup-20261203-070053-074.log`).
- [x] **Real Obsidian plugin loads:** correct version reported by owner; startup showed expected `Setup required` before pairing.
- [x] **New isolated managed Google Drive vault created and connected:** [BVP-3 Drive folder](https://drive.google.com/drive/u/1/folders/1dVmDG2DDBbql2P2PX5b4yEvUOF-4-i4C), owner-reported.
- [x] **BVP-3 status is `idle-ready`:** owner-reported after setup/pairing.
- [ ] **Formal S09A Windows+iOS physical acceptance:** **NOT complete.** No complete two-device, live-run, authenticated/receipt-bound S09A evidence and acceptance has been presented.
- [ ] **Actual BVP-3 file synchronization success:** **NOT tested/verified** by the observations above.
- [ ] **Original BVP-2 inventory migration failure:** separately **UNRESOLVED**; clean BVP-3 initialization does not test that migration.

**What the checkmarks do *not* mean:** None of the above proves iPhone installation, same-device iPhone OAuth, a real two-device run, upload/download success, or the resolution of the BVP-2 migration issue.

## 3. The actual plan: what goes where

| Planned phase | Use existing automated simulation for… | What BVP-3 on Windows can really check | What needs an actual iPhone **if original iOS acceptance is pursued**, and why |
| --- | --- | --- | --- |
| **S09A — Ready to test** | Device-state observation logic, exact source/receipt correlation, identity safeguards, missing-device fail-closed behavior | Exact installed Windows build, real Google OAuth and managed-root pairing, observed Windows `idle-ready` | **iOS plugin actually loads; OAuth happens on that iPhone; it joins the intended root with its own identity.** A virtual device cannot prove iOS packaging, on-device credentials, or native app loading |
| **S09B — Sync and conflicts** | All principal create/update/delete/move/merge/conflict semantics, including many negative cases | Real Windows ↔ Google Drive upload/download and production receipts, in an authorized disposable fixture | **One small Windows→iPhone transfer, one iPhone→Windows transfer, and one representative cross-device conflict** under the original S09B contract. Virtual devices cannot prove actual interoperability through mobile Obsidian, iOS storage and real Drive |
| **S09C — Offline and recovery** | Network faults, stale state, ambiguous effects, crash ordering, resume and no-duplicate recovery | Real Windows network disconnect/reconnect and real Windows Obsidian quit/restart | **Only iOS-specific suspension, termination, foreground return and recovery** where mobile lifecycle behavior is the test. A simulated restart does not exercise actual iOS lifecycle rules |
| **S09D — Paths and large files** | Unicode/path policy, scope protection, integrity, quota/disk faults, synthetic large transfer and scale | Real Windows filesystem path handling and bounded real-provider transfer | **Representative iOS filesystem/DataAdapter path behavior and mobile transfer/resource constraints.** Windows or modeled memory cannot establish mobile-storage/API or actual device-pressure behavior |
| **S09E — Security and lifecycle** | Auth-failure handling, state preservation, revocation classification, re-link/unlink rules and lifecycle invariants | Actual Windows Google revocation/reauthentication and Windows plugin disable/re-enable or uninstall/reinstall, when approved | **On-device iOS OAuth restoration and iOS plugin/credential/data lifecycle** where the requirement specifically concerns iOS. A Windows revocation proves real provider behavior, but not iPhone credential persistence |

**Important:** The rightmost column explains the *unresolved original physical acceptance obligations*. It is **not an instruction to run them now**. The existing S09A–S09E documents are **PREPLANNED / NOT-YET-EXECUTABLE** and DEC-347 defers actual mobile testing until an explicit new Owner decision. Their acceptance criteria have **not** been waived.

### C. Remaining real-platform test checklist — do **only** when authorized

These boxes are intentionally **unchecked**. Each case is a distinct live/physical claim; the already completed automated semantics above do **not** need to be repeated. **DEC-347 still defers all physical iPhone activities**. Items below describe the existing planned gates, not immediate instructions.

#### S09A — Installation, authentication, pairing and readiness

- [ ] **WINDOWS LIVE:** reconcile exact BVP-3 installed/runtime identity, production-authoritative managed-root pairing and device/relay observations into a properly accepted S09A run (not merely the visible `idle-ready` status).
- [ ] **IPHONE LIVE — DEFERRED:** prove the exact artifact actually loads in iOS Obsidian, independently authenticates on that iPhone and pairs to the same managed root with a distinct device identity. **Why:** the simulator has no iOS Obsidian runtime or real mobile OAuth.
- [ ] **S09A formal acceptance:** independently observed, source/device/run-bound Windows **and iPhone** evidence and acceptance, under the original plan. **Do not call S09A PASS before this.**

#### S09B — Real synchronization and conflict

- [ ] **WINDOWS LIVE:** a controlled, approved BVP-3 ↔ actual Google Drive write/read and verified production receipt. **Why:** modeled Drive calls are not real provider interactions.
- [ ] **IPHONE LIVE — DEFERRED:** representative Windows→iPhone creation/download and iPhone→Windows update/download. **Why:** proves actual mobile adapter and cross-device interoperability, not another deterministic semantics permutation.
- [ ] **IPHONE LIVE — DEFERRED:** one representative real cross-device text merge/conflict and convergence. **Why:** proves real clients exchange and apply concurrent edits.
- [ ] **S09B accepted physical evidence** after S09A acceptance.

#### S09C — Real network outage and application restart

- [ ] **WINDOWS LIVE:** genuine Windows offline/reconnect and subsequent safe recovery.
- [ ] **WINDOWS LIVE:** actual Windows Obsidian termination, restart and safe resumed reconciliation.
- [ ] **IPHONE LIVE — DEFERRED:** only actual iOS suspension, app restart/foreground transition and recovery obligations not demonstrable on Windows. **Why:** simulated restarts cannot reproduce iOS lifecycle.
- [ ] **S09C accepted physical evidence** after S09B.

#### S09D — Real paths, content and mobile resources

- [ ] **WINDOWS LIVE:** representative actual Windows path/Unicode handling and content-integrity verification.
- [ ] **IPHONE LIVE — DEFERRED:** actual iOS storage/DataAdapter paths and representative transfer/integrity behavior.
- [ ] **IPHONE LIVE — DEFERRED:** bounded, real mobile large-transfer/resource observation (the registered live test uses an **8 MiB** binary fixture). **Why:** simulated resources are not phone resource limits.
- [ ] **S09D accepted physical evidence** after S09C.

#### S09E — Real provider authorization and plugin lifecycle

- [ ] **WINDOWS LIVE:** real Google revocation, observed non-success, and normal same-device reauthorization/restoration.
- [ ] **WINDOWS LIVE:** real plugin disable/re-enable or uninstall/reinstall and data preservation, under the documented live contract.
- [ ] **IPHONE LIVE — DEFERRED:** iOS-specific credential persistence, restoration and plugin/device lifecycle checks still required by target specification. **Why:** Windows credentials and installed plugin behavior are not iOS proof.
- [ ] **S09E accepted physical evidence** after S09D.

#### S09F / S09V — Final closeout

- [ ] **S09F:** reconcile existing accepted automated evidence with **actually completed** real-platform results, listing any deferred iOS requirement as UNVERIFIED/BLOCKED.
- [ ] **S09V / Stage-3 readiness:** final applicable verification, review and Owner acceptance based on real evidence; no invented completeness from a simulator.

**Status rule:** Until explicitly authorized and run, these remain *pending/deferred*, not FAIL and not PASS. Future Owner changes to the physical scope must be formally recorded; this checklist does not waive the original test requirements.

### The shortest defensible real-iPhone test set (if later authorized)

These are **categories, not dozens of repeated scenarios**, and must be bound to the actual current product requirements before dispatch:

1. **Installation, sign-in and pairing** — proves the real iOS app loads the pinned artifact, performs its own supported Google authorization, and joins the correct managed root. *(S09A)*
2. **A representative two-way synchronization plus one real conflict** — proves the end-to-end Windows ↔ iPhone ↔ Google Drive integration, not another full conflict-permutation matrix. *(S09B)*
3. **Mobile interruption/recovery** — proves actual iOS suspend/terminate/foreground/restart behavior when required. General retry and crash-order logic stays covered by simulation; generic real offline/reconnect can be observed on Windows. *(S09C)*
4. **Mobile path and resource reality** — a small selection of actual iOS file-path/adapter cases plus one bounded integrity-checked large transfer; the existing live registry specifies an **8 MiB** binary fixture for its large-transfer scenario. No invented benchmark or need to repeat synthetic scale workloads. *(S09D)*
5. **Mobile credential and plugin lifecycle** — only iOS-specific revocation/restoration, disable/reinstall/unlink survival behaviors not established by Windows or deterministic evidence. *(S09E)*

**Why these cannot be replaced:** They test **Apple/Obsidian mobile, actual device OAuth and filesystem/lifecycle behavior**. The BVP virtual world has no iOS OS, real mobile app, or physical resource constraints.

## 4. What we should NOT do on the iPhone

Do **not** repeat the entire historical C03–F03 suite physically. Those case IDs are traceability labels; the documented S06/S07 deterministic suites already own the broad semantic matrix. Examples that normally stay simulated: every text/binary conflict permutation; delete-vs-modify variations; clock skew; state/cursor corruption; partial listings; ambiguous remote outcomes; safety thresholds; cancellation race cases; synthetic quota/disk failures; and synthetic scale sweeps.

The WS-07 Verification Plan already makes that distinction in **§3 Product Completion-Evidence Mapping** and **§4 Historical C03–F03 Migration Mapping**. [Read the existing authoritative mapping](../02-workstreams/WS-07-brain-verification-platform/04-VERIFICATION-PLAN.md).

## 5. Current operator path — in order, without extra engineering

1. **Keep the software PASS evidence.** No new full PHX-CI campaign, no new simulator, no new test framework and no GitHub Actions.
2. **Use the existing BVP registries and evidence mappings** to recognize already-proven deterministic behaviors. The direct operational battery registry and the live battery registry are different: [deterministic registry](../../../test-platform/test/batteries/deterministic-battery-registry.ts) · [live registry](../../../test-platform/test/batteries/battery-registry.ts). Historical machine-readable inventory: [BVP API inventory](../02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-api-inventory-20261024.json).
3. **Preserve BVP-3's observed Windows state.** Before a write-bearing physical operation, confirm the approved isolated remote, current installed artifact, baseline, exact action scope, rollback and original receipt/evidence route. A visible `idle-ready` status is not a sync PASS.
4. **Do not launch preplanned S09A–S09E physical batteries automatically.** First reconcile the current test/authority gates and obtain the explicit bounded Owner permission for the actual device/Drive effects. S09A readiness comes before S09B writes; each stage has its own acceptance boundary.
5. **For iPhone, stop at the DEC-347 gate.** If the Windows-first campaign leaves a genuine iOS-only acceptance gap, present the **specific missing requirement, why simulation/Windows cannot prove it, and the smallest proposed real-iPhone test** for a separate Owner decision. If deferred, label the final requirement **UNVERIFIED/BLOCKED**, never PASS.
6. **S09F is the final evidence-reconciliation task.** It must use existing source-bound deterministic and physical receipts, explicitly report gaps and preserve the distinction between simulation and physical proof. It is not authorization to reinvent tests.

## 6. Source of truth and how to maintain this guide

**This is a reader-friendly index of existing authority, not a replacement requirement or a new test authorization.** If it conflicts with a later explicit Owner decision, the target specification, decision register, or exact current task/STATE, the higher authority wins; correct this guide in the same documented change.

Primary source material:

- [Owner decisions, especially DEC-347 and DEC-350](../../authority/decision-register.yaml).
- [WS-07 Verification Plan, §§3–4](../02-workstreams/WS-07-brain-verification-platform/04-VERIFICATION-PLAN.md).
- [WS-07 Build Decomposition, S06–S09](../02-workstreams/WS-07-brain-verification-platform/03-BUILD-DECOMPOSITION.md).
- [Product and BVP requirement traceability](../01-target-system/requirement-traceability.md).
- [S09A](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09a-windows-ios-install-authentication-and-pairing-baseline.md) · [S09B](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09b-physical-bidirectional-synchronization-and-representative-conflict.md) · [S09C](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09c-physical-offline-reconnect-and-interruption-resume.md) · [S09D](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09d-physical-path-platform-and-resource-large-transfer-coverage.md) · [S09E](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09e-physical-auth-revocation-and-lifecycle-safety.md) · [S09F](../02-workstreams/WS-07-brain-verification-platform/tasks/s09/09f-requirement-evidence-traceability-closure.md).
- [Current STATE](../../state/current-state.yaml) · [BVP operator runbook](bvp-operator-runbook.md).

**Mandatory discovery:** This guide must be linked at the **top of the BVP operator runbook**, which repository-root `AGENTS.md` requires every authorized BVP agent/operator to read. It is also linked from the verification directory and developer navigation indexes. Do not bury it under the historical S09 task files.

**Documentation-only:** This guide creates no new executable, changes no scenario or requirement, grants no physical or Drive authority, and reclassifies no historical result.
