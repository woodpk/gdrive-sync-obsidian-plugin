# BRAIN testing guide: simulated iPhone vs. real devices

**Read this first when deciding what to test next.**  
**Updated:** December 3, 2026  
**Applies to:** BRAIN Verification Platform (BVP), WS-07, including the current `0.1.20-bvp.6` validation build.

> **In one minute:** Most synchronization logic has already been tested automatically using the existing Windows-hosted virtual devices. **Do not rerun those suites just because we are now testing in Obsidian.** Use the isolated Windows BVP vault for the real Windows/Google Drive behavior that simulation cannot prove. **A real iPhone is deferred under Owner decision DEC-347**; use one only for the remaining **genuinely iOS-specific** evidence after a separate explicit Owner authorization. Do not pretend the simulator is the iOS operating system.

## 1. Three kinds of proof — and what they really mean

| Label | What it tests | What it cannot prove |
| --- | --- | --- |
| **SIMULATED** | Production planner, executor and synchronization-state logic against the BVP's virtual local/remote devices; conflicts, retries, crash/recovery, safety, metadata and faults | Actual Obsidian iOS app, Apple storage APIs, browser-based mobile OAuth, iOS suspension, actual Google service behavior |
| **WINDOWS LIVE** | The plugin installed in Windows Obsidian; real Windows files, real Google authentication/Drive, real plugin and Windows lifecycle | That the same code and behavior work in iOS Obsidian |
| **IPHONE LIVE** | Actual iPhone/iOS Obsidian installation, independent OAuth, iOS vault adapter/storage, iOS lifecycle, constrained mobile behavior, and cross-device effects involving that device | Every possible semantic permutation: deterministic evidence remains the primary proof for those |

**Key distinction:** BVP's “simulated iPhone” is a *logical device in a deterministic virtual world*. It is **not** an iPhone or an iOS emulator. A registered `live` scenario is **not automatically runnable in the simulator**. Check the mode and actual runner before claiming coverage.

## 2. What has already been done? Do not start over

- **Latest accepted software-only qualification:** `0.1.20-bvp.6`, exact executable source `177b4ab42e3ed730efad902997456aa0aa62387c`. PHX-CI run `ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca`: **665/665 focused BVP tests, 1,413/1,413 native product tests, 13/13 stages PASS**. Independent review accepted the prerelease-version correction with minor findings. This is **software evidence, not iPhone evidence**. [Original result](../../test-results/ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca/result.md).
- **Additional operational simulation evidence:** the November 28 DEC-339/362 direct BVP run reported **107/107** tests passing (25 metadata-continuity plus 82 recovery/safety), using **an earlier exact accepted source**. Preserve its provenance; do not relabel it as a physical or fresh `.6` run. [Assessment](../02-workstreams/WS-05-integrated-sync-product/tasks/dec339-direct-bvp-operational-assessment-2026-11-28.md) · [Original summary](../../research/bvp-operational-runs/30455216137b4a808365e2c68dca78e2/operational-summary.json).
- **S09A simulated readiness software** already has published PASS evidence; STATE explicitly says **do not rerun it administratively**. [STATE](../../state/current-state.yaml).
- **Owner-reported December 3 Windows progress:** a new isolated BVP-3 vault has the verified `.6` files, an isolated Google Drive managed root, and plugin status `idle-ready`. This is a **reported real Windows observation**, **not** a formal S09A Windows+iOS PASS, BVP live-run receipt, or successful synchronization.
- **Known separate problem:** the earlier BVP-2 canonical-inventory migration blocked startup. Fresh BVP-3 startup does **not** prove that migration works.

**Rule:** Reuse original results against their own immutable source identities. Re-run a test only for a documented change, real defect, or unsatisfied acceptance requirement—not to recreate an already accepted checklist.

## 3. The actual plan: what goes where

| Planned phase | Use existing automated simulation for… | What BVP-3 on Windows can really check | What needs an actual iPhone **if original iOS acceptance is pursued**, and why |
| --- | --- | --- | --- |
| **S09A — Ready to test** | Device-state observation logic, exact source/receipt correlation, identity safeguards, missing-device fail-closed behavior | Exact installed Windows build, real Google OAuth and managed-root pairing, observed Windows `idle-ready` | **iOS plugin actually loads; OAuth happens on that iPhone; it joins the intended root with its own identity.** A virtual device cannot prove iOS packaging, on-device credentials, or native app loading |
| **S09B — Sync and conflicts** | All principal create/update/delete/move/merge/conflict semantics, including many negative cases | Real Windows ↔ Google Drive upload/download and production receipts, in an authorized disposable fixture | **One small Windows→iPhone transfer, one iPhone→Windows transfer, and one representative cross-device conflict** under the original S09B contract. Virtual devices cannot prove actual interoperability through mobile Obsidian, iOS storage and real Drive |
| **S09C — Offline and recovery** | Network faults, stale state, ambiguous effects, crash ordering, resume and no-duplicate recovery | Real Windows network disconnect/reconnect and real Windows Obsidian quit/restart | **Only iOS-specific suspension, termination, foreground return and recovery** where mobile lifecycle behavior is the test. A simulated restart does not exercise actual iOS lifecycle rules |
| **S09D — Paths and large files** | Unicode/path policy, scope protection, integrity, quota/disk faults, synthetic large transfer and scale | Real Windows filesystem path handling and bounded real-provider transfer | **Representative iOS filesystem/DataAdapter path behavior and mobile transfer/resource constraints.** Windows or modeled memory cannot establish mobile-storage/API or actual device-pressure behavior |
| **S09E — Security and lifecycle** | Auth-failure handling, state preservation, revocation classification, re-link/unlink rules and lifecycle invariants | Actual Windows Google revocation/reauthentication and Windows plugin disable/re-enable or uninstall/reinstall, when approved | **On-device iOS OAuth restoration and iOS plugin/credential/data lifecycle** where the requirement specifically concerns iOS. A Windows revocation proves real provider behavior, but not iPhone credential persistence |

**Important:** The rightmost column explains the *unresolved original physical acceptance obligations*. It is **not an instruction to run them now**. The existing S09A–S09E documents are **PREPLANNED / NOT-YET-EXECUTABLE** and DEC-347 defers actual mobile testing until an explicit new Owner decision. Their acceptance criteria have **not** been waived.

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
