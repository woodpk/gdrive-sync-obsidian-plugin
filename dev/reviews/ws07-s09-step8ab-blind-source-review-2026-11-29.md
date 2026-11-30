# WS-07/S09 Step 8A/8B — Blind Independent Source Assessment
Date: 2026-11-29 ET | Pass 1 — frozen before authored test, source-history and PHX-CI evidence inspection

## Immutable review boundary
Repository: woodpk/gdrive-sync-obsidian-plugin
Branch: build/ws07-s09-validation-artifact-20261128
Source: 828bd4938840fc059cdfe164ac196bacd2b26044
Tree: d6f729660c0e184cff2a351de1d476fddaf7e078
Input state: ce164ae37905b98497dd99438008ff4c9938bfce; handoff count 1.
The GitHub branch ref and commit/tree identities were checked independently. Requirements: S09 normative review scope S09-STG-01–04 / BIND-01–03; WS-07 architecture frozen dependency, evidence, live command and budget limits. Neutral S09 staging/binding contracts were consulted only for normative semantics. Tests, previous Reviewer findings, source history and PHX-CI evidence were not consulted for this disposition.

## Production/tooling source observations
- `test-platform/src/build-validation-artifact.ts` builds a validation-only browser plugin from the actual `src/main.ts` plus the explicitly approved validation entrypoint; it requires Git HEAD, production/validation inputs and permitted test-platform dependencies, hashes byte content and manifest, and writes an identity record. Optional nonshipping prerelease version modifies only copied validation manifest.
- Existing `dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1` selects an explicit stage-only software mode mutually exclusive with physical, recovery and governance modes, requires exact branch/clean HEAD, pinned PHX-CI and an isolated C:\temp GUID root, rejects existing stage destination and sets temporary staging selectors with restoration. Ordinary verification and physical pathways remain separately gated; no additional script was observed.
- `test-platform/test/batteries/s09a-validation-artifacts.ts` declares immutable historic and current source/artifact/manifest pairs, including distinct iOS version 0.1.20-bvp.4, plus exact current-pair resolution and restrictive descendant path allowlist. Neither a user-provided arbitrary digest nor branch name is treated as proof of the staged pair.
- `test-platform/test/batteries/phxci-physical-bridge.ts` requires current pair for the new physical S09A path while preserving historical Windows smoke identity. It requires ancestry and enumerated-path diff when controller source differs from staged source. The immutable publication reader similarly verifies ancestry plus path restrictions for current dual evidence. Dual-device privacy projection and published-result validation bind installed Windows/iOS manifests separately; completed status demands both device observations. Partial/blocked results must not invent missing measurements.
- `test-platform/test/batteries/run-live-battery.ts` checks the exact installed build identity and resolves a paired Windows manifest for dual-device readiness. Actual dispatch and source/physical evidence gates remain in the bridge.
- Source has no indication that staging itself installs, activates, releases or dispatches a live device operation. This is a source-only observation, not a result claim.

## Blind risks requiring second-pass adjudication
B01 — Proof of staged executable byte identity, immutability, isolated roots and no substitution depends on actual test assertions and original PHX-CI/staged evidence. Static source inspection alone cannot attest that the external staged directory still exists.
B02 — The descendant path allowlist intentionally permits controller and development records. Its safety depends on Git ancestry and complete changed-path analysis; accepted review/report/evidence additions should not be mistaken for production-source requalification.
B03 — Both exact platform identity and privacy-safe partial status handling must be verified with adversarial test oracles; synthetic tests cannot prove actual installed devices or pairing.
B04 — Existing builder-controlled physical operator still possesses live modes. A software PASS cannot authorize execution; explicit Owner and exact device installation gates remain mandatory.

## Frozen blind assessment
**SOURCE-LEVEL CONDITIONAL PASS**, pending authored tests, ten-family mapping, original staged artifact/evidence and exact current candidate PHX-CI identity. No defect requiring immediate source rejection was established within the inspected nonshipping source. No tests were executed and no physical, installation or release authority is implied.
