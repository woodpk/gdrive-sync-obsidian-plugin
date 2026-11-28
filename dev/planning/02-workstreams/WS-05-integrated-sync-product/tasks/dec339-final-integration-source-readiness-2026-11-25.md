# DEC-339 / DEC-362 final integration — Builder source readiness

## Scope and identities
Owner authorized candidate assembly and software qualification only. Merge c379f08c0a950d4d1186080ed2ef896c9581325f; master baseline 08cb4a2a861f4fd697fca1c740c03b6671668715; accepted combined source 0bae5189c46b0afa14e96bab14ebbedc53db61a1; pinned PHX-CI 4cf0c865c7b189641e2acebc0a6ad757b6f01992. Prior integration candidate 6d746a440744c75a822e0bad3592defd5bcad874, tree 4af27b87396a096912490a9c586577cc8c511097. Preserve accepted code, tests, evidence and frozen governance; no production changes. Exact dispatch source is the commit containing this record and test changes.

## Ten-family requirements-to-test mapping
All retained tests must execute again on the integrated candidate. Original combined PHX-CI run 22433c07-b82f-4d88-8de5-121be7e98ef7 establishes historical discovery, not new qualification.

| Family | Required composition and retained regression oracles |
| --- | --- |
| Nominal | New controller HTTP same-ID upload, second-device download, reverse update, clean merge; DEC362-14 |
| Negative/boundary | New failed Changes replay; DEC362 stale revision, wrong content/size, sibling ambiguity; Step 6 malformed and incomplete observations |
| Legal/forbidden transitions | Persisted dispatch authorization before HTTP PATCH; no create/trash/replacement; C13 create vs update |
| Retry/recovery | New failed Changes retry, restart and no-op; C13 exact-ID recovery; BU02 ambiguous effect, cancellation, atomic publication retry |
| Interleavings/order | Before-dispatch authority and post-PUT exact-ID read; Step 6 horizon race, BU02 stale preview; DEC-363 narrowly accepted residual |
| Persistence/integrity | Independent device stores, restart, canonical BASE/cursor/generation/hash; retained migration, rollback and journal-generation coverage |
| Identity/security/trust | Stable ID, synthetic bearer check, independent device identity; retained wrong account/grant/domain/scope/access/ID |
| Contracts/compatibility | Production adapter/controller composition, Step 6 default-off, legacy parity, rollback/re-enable; genuine reserved-ID create |
| Architecture | Existing BVP architecture guard, metrics, shipping isolation, repository gate; no change to frozen surfaces or BVP core |
| E2E/fail-closed | New HTTP/controller/store composition and failed replay preserving copies/cursor/generation; BU02 destructive safety, incomplete feed and recovery |

## Source readiness and execution
New native test uses actual controller, production executor and GoogleDriveAdapter with synthetic HTTP and independent FakeDatabase stores. Hash derives from actual provider bytes through Node crypto. Oracle requires same-ID PATCH/PUT, durable authorization, exact-ID pre/post reads, terminal receipts, canonical BASE and inventory identity; rejects alternative write endpoints. Failure case preserves active generation, canonical cursor and copies before retry. Native test discovery: tsconfig.test.json and npm test; focused BVP: npm run test:bvp-root. Existing architecture and repository checks remain unchanged. Prior authorized frozen changes relative to master require existing authorized-governance classification; no additional freeze changes permitted. Static inspection only; compilation, fixture behavior, discovery, assertions, artifacts and qualification not yet verified. No live provider/device claims.

Reuse existing dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1 with SoftwareOnlyBranch, SoftwareOnlyGovernance and ExpectedSourceSha; isolated C:\temp\<GUID> control clone; development artifact; pinned runtime; push original PHX-CI evidence. No additional PowerShell file, physical mode, promotion or activation. Initial run necessary because the new regression has never executed. Await original result.json/result.md/terminal.log and dev/_ca-output.md before final review. No master merge, operational testing, or activation authorized. Handoff-count remains zero.
