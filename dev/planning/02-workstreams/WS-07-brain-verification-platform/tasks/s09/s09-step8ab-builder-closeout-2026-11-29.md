# S09 Step 8A/8B — Builder software-only closeout and next authorization boundary

Date: 2026-11-29; Builder build-brain-74 (successor receiving Owner-delivered Handoff B). Repository: woodpk/gdrive-sync-obsidian-plugin; branch: build/ws07-s09-validation-artifact-20261128.

## Accepted exact scope

The final independent verdict is PASS WITH MINOR FINDINGS, software-only staging and S09A identity binding. Incoming state commit 116f38e3dbec7bc96e11a964b5dd5da058db1001; feature-scoped handoff-count 2, recipient BUILDER. Receipt/closeout is not another cross-role handoff; count remains 2. Master remains 31a664f9b3361503c693f8a52a58d24d1b292d11. Normative scope: dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/s09/s09-current-validation-staging-binding-review-scope-2026-11-29.md.

| Qualification | Source SHA | Tree | Original PHX-CI run | Original evidence commit | Results |
|---|---|---|---|---|---|
| 8A staging | 1182bedd252342a25e04dd3a699c31fe49a982a1 | bec9eba4ccc47a204bbbbb6bd2f851870aeac37f | 058c81d4-b119-443d-bdbd-8d71f6aef044 | bee8a6847a843b4534e956597a3d87856813b0b1 | 13/13 stages, 661/661 focused, 1404/1404 product PASS |
| 8B binding | 828bd4938840fc059cdfe164ac196bacd2b26044 | d6f729660c0e184cff2a351de1d476fddaf7e078 | 142a4a3e-44a7-471e-bb75-f124310d06f7 | b4d53d7d9a8bb24ccaeeb00e1b6e1c14c124dc05 | 13/13 stages, 665/665 focused, 1404/1404 product PASS |

Original result.json, result.md and terminal.log are under dev/test-results/<run-id>/. Both original structured results bind exact HEAD/tree and master baseline, all stage exits zero, with original TAP counts and staging identities. Runtime pin 4cf0c865c7b189641e2acebc0a6ad757b6f01992; framework version 0.2.0-dev.2. Original blind assessment dev/reviews/ws07-s09-step8ab-blind-source-review-2026-11-29.md at 1f283a194c40cb6405f9d39e4bcf6949cb3f08e3; final review dev/reviews/ws07-s09-step8ab-final-independent-review-2026-11-29.md at 9dc3ee1a61197b5507d36b7a2cfb3211d0e5b876. Both are ancestors of incoming state; no later changes to the original reports or original run directories. GitHub compare confirms the 8B source descends from 8A by five commits with 16 changed paths, all within the registry's permitted controller/tests and dev records; the incoming state descends from 8B by five commits with only evidence, planning, state and independent review changes. No substantive rerun needed. No new software validation executed in this closeout.

## Original staged pair — preserved, not installation approval

Original stage root: `C:\temp\e82c4f13f0b840dc9ce4ee9523852269\validation-artifacts`. Subdirectories `windows` and `ios` each contain main.js, manifest.json and build-identity.json. Both main.js files: 1,191,443 bytes, SHA-256 d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9.

| Platform | Manifest version | Manifest SHA-256 | Identity file SHA-256 |
|---|---|---|---|
| Windows | 0.1.19 | d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965 | cf38990d1feeb3d0fc49bec87e07f0c5156f0ad007d905df5d8c08fc6852a91c |
| iOS | 0.1.20-bvp.4 (test-only) | 8ecbdff88f24c0f0ef45e1643060969440d61ba38d1b9a06d1fd1eddce02cef0 | 42b5ec766d9251fdbea58764d13304942a7cafffff8053a3d890f18b1887af6c |

Shipping artifact observation fc85bd84de3c1fcce41b7d24833e8163e2890d92178e3b3b0d094d0437996291 is distinct. Current staged filesystem existence and hashes NOT VERIFIED in this session; never substitute a new build, a historic release, or the controller's shipping artifact.

## Retained findings and next separately authorized activity

- M01: PHX-CI-coordinated exact original six-file integrity and identity checks must pass before installation; absent or mismatched files block, preserve evidence, and require explicit recovery disposition.
- M02: no physical installation, OAuth, pairing, mailbox compatibility, actual sync or device-operation proof.
- M03: future controller descendants require exact ancestry and complete allowed-path checks; any changed executable controller needs appropriate new qualification and independent review.
- M04: installation, dispatch, activation, migration, merge/promotion and release remain separately gated; none authorized or performed here.

The next proposed Owner authorization is bounded **software-only installation/operator preparation**, not installation itself. Existing `dev/scripts/Invoke-PHXCI-S09A-Deploy.ps1` is NOT suitable for the new pair as written: it pins the historical branch bvp-s09a-request-attribution-01, historical base and runtime 69c4aa077d4a1a46d1e85e59f39d36285be99e83, rebuilds/stages and may copy files; its already-installed path checks main.js alone. Existing `dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1` defaults physical modes to fix/s09-bvp-live-controller-20261022 and rejects combining physical flags with SoftwareOnlyBranch. Do not invoke either for the current physical route without separate bounded design, correction, PHX-CI qualification and applicable review. Reuse existing four-script budget, current pins and PHX-CI-only authority; no new script or shipping change. Before proposing BVP execution, complete fresh full operator runbook/API audit and exact source/decision grounding under AGENTS.md; no operational command supplied here.

Preparation must establish exact Windows/iOS isolated destinations, exact paired hashes and source identity, current controller lineage, current PHX-CI pin, safe preservation/rollback of installed files, manifest/identity verification even on already-installed route, and no mutation of settings, relay, production vaults or Drive. A test-only iOS distribution mechanism, if needed, must preserve original exact bytes and be separately authorized; no release assets published here. Once the preparation is qualified/reviewed, seek separate explicit installation authorization, then separately approved physical readiness/dispatch. No new code, tests, scripts, original evidence or review reports changed in this closeout. No promotion of the feature branch to master.

**Closeout:** complete for Step 8A/8B software scope only. Next action: Owner authorization for bounded installation/operator preparation.
