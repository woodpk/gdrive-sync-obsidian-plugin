# S09 DEC-367 INT03 — Owner-directed scope recovery
2026-12-01 | build-brain-75 | Owner expressly authorized selective removal of out-of-scope INT03 implementation and restoration of established deployment architecture after the read-only self-audit and architectural reassessment. Authorization covers this restoration and state clarification only.

## Immutable scope and disposition
- Accepted INT01/INT02 closeout 5a5d2acc5215da7dc26a6cfd5034e11938831798, tree 722b701ae17b5fdbd410c93182997dbf5cdc3be8; accepted software a2fdf779acb4798ff5d9e7e162b949232b2967e6.
- Superseded development head 8231465f51c3224d19c56c1e03530dff5c87703e, tree 54d5d8eebfd422cc1aceeaadcbd181d2fc3fcb42; all its history remains reachable as direct parent of this forward recovery commit. No reset, force-push, branch deletion or historical record removal.
- Master 31a664f9b3361503c693f8a52a58d24d1b292d11 remains untouched.
- Restore the exact accepted Git blob and mode for the following five paths, with no newly authored executable logic:
  - `dev/scripts/Invoke-PHXCI-S09A-Deploy.ps1` — 12db30be0b9ea65b7c4b0414851fb10a6f0fc13c
  - `dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1` — ee645a65230f7a826e5a8b98553390d84cc0a349
  - `test-platform/test/batteries/phxci-physical-bridge.ts` — d87b57363a88f260f04e53211b4d9cddbf980942
  - `test-platform/test/s09a-physical-dual-bridge.test.ts` — c82405d1dd89d0b7dec0333c28c27b3bd6704791
  - `dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-ts-exports-part2-20261024.json` — db64cad2d27c251dbc26f7edec9a66f566a709e4
- Remove the active executable INT03 offline-kit wrapper/rehearsal additions and the subsequent unqualified transaction subsystem, custom request/authorization schema, leases/receipts, startup seal and iOS local-export workflow. Restore the original Windows deployment interface and operator, and the corresponding original test module/export inventory. This does not establish the historical deployment script is presently safe to execute on the new artifact pair.
- Keep existing production source, shipping configuration, validation-only device agent, artifact registry, dependency/runtime pins, frozen architecture guards and all other executable paths identical to the accepted baseline. No salvage code introduced now; valuable checks/backup concepts remain available in immutable history for separately approved minimal adaptation.
- Retain all original qualification evidence (including both failed runs and R3 PASS), independent reports, and original requirements. Historical implementation plan is explicitly superseded, not erased. INT03 handoff-count remains 2, original Reviewer CORRECTION REQUIRED and F01/M01–M03 remain open. Prior INT01/02 acceptance, M01–M04 and exact staged artifact bindings remain intact.

## Retained evidence and artifact custody
Original stage source 56df854f99a732b847dae7d12199abd2d761e293, run 90e35fe3-440d-4c14-965e-bed16a939706; INT02 run 315b091e-fcbb-4af8-86bd-d7b95fe7713e. R3 run 3df1330a-329a-4bde-87a1-db97ad2945f7 at source 8e54ee4dfa36b79aa344cc22d55737b3b8043ce6 retains historical 13/13, 672/672 focused, 1413/1413 native PASS and exact six-file reobservation/kit. Independent report e5ba68ead40fe43bcea053d6084a352950bf8b97 rejects full INT03. Later corrective source never qualified. Original artifact stage, offline kit and Owner-reported permanent backup are retained without any local operations; current external bytes not reobserved. Synthetic rehearsal files are not actual installed-plugin backups.
No test execution or new PHX-CI result is claimed for this recovery. Git identity comparison is source-level evidence of exact restoration, not new qualification or acceptance. No additional Owner execution is requested.

## Next boundary
Development stops here pending explicit Owner direction. Future bounded preparation, if authorized, must reuse the established Windows procedure and BRAT test-only GitHub prerelease, consume exact accepted staged bytes without rebuilding or substitution, preserve prior three-file presence/bytes and protected device-local state, resolve installed identity-file evidence using existing device capabilities wherever possible, and distinguish pre-start restoration from DEC-367 v2-aware post-migration rollback. DEC-361 canonical-master provenance and separate publication/install/physical authorization remain mandatory. The Owner rejected iMazing; no alternative transfer architecture or credential/state export is authorized. No new Build Units, scripts, schema or governance changes authorized. No master integration, installation, live migration, physical dispatch, release or promotion.

Source recovery record is descriptive only; does not waive any remaining INT03 requirement or F01. Subsequent changes require separate scope direction and appropriate qualification/review.
