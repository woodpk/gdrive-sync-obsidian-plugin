# S09 / DEC-367 — reconcile accepted source and validation tooling

2026-11-30 | Builder build-brain-74 | Owner-directed continuation, isolated candidate only.

## Scope and required behavior

Combine accepted DEC-367 source and tests with accepted S09 Step 8A/8B software-only staging/binding tooling, preserving both immutable histories and original evidence. Master 31a664f9b3361503c693f8a52a58d24d1b292d11 remains unchanged. Metadata closeout c7148be4de389653db91d977be744fcb65509d1c; S09 closeout 1fe3e07ebf8da23df1edc757fa300844471e1ec4; both descend from the same baseline. Existing shipping production and safety contracts unchanged from accepted DEC-367. D339-06 retains complete reconciliation. No physical operation or release.

## Exact tree reconciliation

Compared all three untruncated Git blob trees. Only overlapping changed paths are dev/state/current-state.yaml and dev/_ca-output.md. Both state files append independent sections to byte-identical master state; combine those sections, retain prior acceptance identities, and add a new coordination section. Retain DEC-367's newer canonical PHX-CI pointer until integrated run publishes its own; original S09 evidence remains under dev/test-results and both parent histories. Copy every S09-only changed blob by immutable object identity (including tests, operator, bridge, registry, export inventory, reviews and evidence), preserve all metadata-side blobs. No conflict or edit to production or authored tests at reconciliation. Two-parent commit, no force or master movement. Historical S09 staged pair is no longer eligible for installation as the current DEC-367 candidate; its identities and qualification are preserved. Its descendant guard must continue rejecting shipping drift; do not relax it to make the old pair usable.

## Next bounded software preparation

INT-01 qualify combined source and stage a new exact Windows/iOS validation-only pair through the existing PHX-CI-controlled S08B staging path. Use isolated unique C:\temp run root; no live dispatch, installation, asset publication or shipping manifest change. Stage source must contain all accepted product and S09 code. Select an unused test-only prerelease identifier after checking existing tags/releases; update only the existing explicit staging selector and corresponding stage test, retain historical artifact pins. Compare shipping main.js against BU-01/02 accepted digest; no unexplained shipping change. Record measured six-file identities and original stage results, no guessed hashes.

INT-02 bind freshly measured pair in existing S09A registry, bridge/tests and operator; preserve historical evidence, require exact source/identity and descendant allowlist, no arbitrary pins, no unrelated path waiver. Requalify combined binding source and obtain final independent review of the bounded integration/restage changes. Existing Reviewer may continue while capacity remains; no new-session requirement merely for a transfer.

INT-03 prepare exact installation and rollback tooling using existing script budget, current PHX-CI pin and qualified staged bytes, no rebuilding during installation, verify all three files for each device, preserve settings/pairing/relay and recovery state. Separate authorization for master integration, installation, live migration and physical dispatch. Do not treat stage/qualification as those approvals.

## Retained scope limits

DEC-367 BU-01/02 minor findings, G01 historical Owner exception and S09 M01–04 remain; no new safety waiver. Current candidate reconciliation is repository construction, not executable validation. PHX-CI exclusive; no GitHub Actions. Before operational BVP commands comply with fresh full runbook/API audit and current authority per AGENTS.md. No direct BVP command generated here. 
