# Independent source assessment — S09 prerelease consistency

Reviewer: review-brain-12. Source: 177b4ab42e3ed730efad902997456aa0aa62387c; tree: 7609f84269da790e215a6285eddbd8180db0a29a. Authority: dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/s09/s09-prerelease-manifest-consistency-2026-12-02.md at 766326a2120d2c98cb075bb29ed462f38f006a5e.

## Independence limitation
Initial state verification inadvertently exposed unrelated historical review/verification summaries. Owner subsequently explicitly directed this Reviewer to proceed. This is an independent source assessment, not a claim of pristine blindness. No candidate test file or original PHX-CI report was deliberately opened before this report.

## Source observations
- Shipping manifest/package retain 0.1.19; versions.json retains 0.1.19 and 0.1.0. Normal shipping build uses src/main.ts and separate root main.js output.
- test-platform/src/build-validation-artifact.ts writes a separate validation output, binds git HEAD, includes real production and validation entrypoints, rejects unexpected test-platform module inputs, optionally applies a syntactically validated prerelease version to the copied manifest, then hashes actual artifact and manifest bytes into build identity. It does not change shipping manifest.
- dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1 lines 35–43 require ordinary software-only staging and explicitly allow the correction branch. Lines 140–148 clear ambient stage selectors and bind staging root and expected source. The operator does not itself set bvp.6; correctness depends on the PHX-CI staging selector (test-side, deferred to evidence pass). No physical mode is authorized by this staging path.
- The generic builder deletes its own temporary output before rebuilding; occupied final staging directory rejection is a distinct requirement, delegated to staging selector/operator, not established by this generic builder alone.
- Source-level result: no confirmed defect in inspected production/shipping and operator boundary sufficient by itself to defeat this scoped correction. Exact version, paired directory contents, stale/mixed rejection, identity and qualification require inspection of staging test/selector and original evidence. This is not an acceptance verdict.

No tests, build, scripts or software validation executed. No production edits. Freeze before deliberate candidate test/evidence inspection.
