# S09 DEC-367 INT01/INT02 — Builder software-only acceptance closeout

2026-11-30 | Builder build-brain-75 | Reviewer review-brain-11 | branch build/ws07/s09-dec367-integration.

## Acceptance and evidence

Incoming state 3f187fed51c022b99734fa0f1d0826248b34b193, feature-scoped handoff-count 2, recipient BUILDER, direction REVIEWER_TO_BUILDER. Live GitHub branch and master refs independently retrieved: master remains 31a664f9b3361503c693f8a52a58d24d1b292d11. Receipt and closeout do not increment count. Final verdict PASS WITH MINOR FINDINGS — ACCEPTED SOFTWARE ONLY. Planning: dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/s09/s09-dec367-integration-and-restaging-2026-11-30.md. DEC-367 and existing frozen BVP boundaries remain governing.

| Stage | Exact verified source | Git tree | Original run | Evidence commit |
|---|---|---|---|---|
| INT01 | 56df854f99a732b847dae7d12199abd2d761e293 | ee5d621f071337cd27c06fda1c4397804910461b | 90e35fe3-440d-4c14-965e-bed16a939706 | 4ea3bc2f49fab3b0245ec02a6ba4babea88da23b |
| INT02 | a2fdf779acb4798ff5d9e7e162b949232b2967e6 | dc2e7d0b92dec3001846f339f0d993e62f1cefd7 | 315b091e-fcbb-4af8-86bd-d7b95fe7713e | bd6501c259feb126a02021b41ef60b8b05f8fd6f |

Read original result.json, result.md and terminal.log at each immutable evidence commit, under dev/test-results/<run-id>/. Each result binds the stated source/tree/base, all 13 stages PASS, 665/665 focused and 1413/1413 native tests, zero failures/cancellations/skips, operator exit 0, runtime 4cf0c865c7b189641e2acebc0a6ad757b6f01992 (0.2.0-dev.2). Each evidence commit directly descends from its qualified source; both are ancestors of incoming state. GitHub compare reports no changed original INT01 run paths after INT01 evidence and no changed original INT02 run paths after INT02 evidence. Accepted source to incoming state changes only dev evidence/planning/review/state records. No rerun or new executable software validation is required or performed.

Read frozen source assessment dev/reviews/s09-dec367-int01-int02-blind-source-review-2026-11-30.md at 61ccb662920ad284cfd1ee8caa4dd76bbd64bb04 and final report dev/reviews/s09-dec367-int01-int02-final-independent-review-2026-11-30.md at 3ef82d0028dd6b0af03d260d5db3c59b17ce22fe. Both are ancestors of incoming state; the final review commit is its direct parent. Reviewer disclosed previous exposure under explicit Owner direction; source-first assessment not a fresh blind review. Preserve actual verdict and all limitations. No alteration to reports, qualification source or original evidence.

## Preserve original INT01 staged bytes

Root: `C:\temp\14593128a0f84727937838b7ef3ececa\validation-artifacts`. Subdirectories windows and ios each contain main.js, manifest.json and build-identity.json. Both main.js files: 1198771 bytes, SHA-256 fbe69025c28f1a4364bd37c5f2a010f437a0d96da0ba9d169677840244bb90ae. Original INT01 terminal marker independently retrieved and matches the recorded binding.

| Platform | Manifest version | Manifest SHA-256 | Identity SHA-256 |
|---|---|---|---|
| Windows | 0.1.19 | d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965 | d87a791b57e83982f1f27099207d608a7aa70144109b78a9473530157845b45e |
| iOS | 0.1.20-bvp.5 (validation only) | fedea626293ec1d096e81fedc9d85ad8a8a653e7cb3c0ae6867034988aba276b | 6bd31ca12bb7599d5ad3539b9ac727a9ced15dbab6a203025aca15e4660a44b1 |

Both original runs report distinct shipping main.js 1103217 bytes, SHA-256 a833473ed188b0b97b560b53125daafc58e42a5e3352e6406326cad47e99efc6. INT02 disposable validation build is not the INT01 stage. Historical bvp.4 pair is not eligible for current installation. Owner filesystem inaccessible to this session; no physical file reobservation or copying performed.

## Retained findings and next gate

- M01: Reobserve all original six files and exact identities through PHX-CI before any authorized installation. Missing/mismatched bytes block; do not rebuild or substitute silently.
- M02: iOS device receipts do not attest the installed build-identity.json digest. INT03 must provide separate exact three-file integrity proof for both devices, including already-installed paths.
- M03: Preserve exact controller ancestry and allowed-path guard; future executable changes require appropriate PHX-CI qualification and independent review. No general descendant waiver.
- M04: Do not substitute INT02 disposable validation output or shipping artifact for the original staged INT01 pair.

INT03 is separately gated software-only installation/rollback preparation: reuse existing script budget and pinned PHX-CI; exact isolated platform destinations, original bytes (no rebuild), three-file integrity, preservation of settings/pairing/relay and recovery state, bounded backup/rollback, fail-closed missing or mismatched source and install destinations. Any executable verification must be PHX-CI-coordinated. Follow AGENTS.md fresh runbook/API audit and protocol retrieval gates before any BVP invocation or validation-related authoring. The handoff and plan expressly reserve separate authorization; no INT03 implementation or invocation begun. No installation, live migration, physical dispatch, master integration, asset publication, promotion or release authorized or performed. Prior accepted minor findings and DEC-367 constraints remain.

Closeout complete for INT01/INT02 software only. Next action: Owner authorization for bounded INT03 installation preparation only.
