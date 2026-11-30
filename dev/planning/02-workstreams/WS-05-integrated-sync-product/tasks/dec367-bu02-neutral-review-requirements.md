# DEC-367 BU-02 — Neutral normative review scope

Feature: WS-05 / DEC-367 / BU-02 — D339-06 Convergence-Read Proof Equivalence.

This is a requirements-only extract, not a new decision, implementation description, assessment, or evidence report. It preserves the controlling normative provisions from the decision register (DEC-339, DEC-363, DEC-365, DEC-367), TSS §7.9 and the DEC-367 activation/migration plan BU-02 at the immutable source below. Historical status, implementation discussion, results and assessment text are intentionally excluded. In blind Pass 1, consult this extract and the exact production source only; original mixed-role planning and evidence are available for Pass 2 after the independent source assessment is frozen. No conclusion is supplied here.

## Normative requirements

- Maintain stable device-local remote object and parent identities, scope-bound evidence, trusted BASE, durable cursor and effect authority. Missing or unobserved data is unknown, not proven absent.
- Prefer targeted identity/effect verification over redundant discovery only where the narrower proof satisfies the same identity, uniqueness, provenance, precondition, convergence and recovery requirements. Inventory alone never authorizes deletion or uncertain mutation. Stale, partial, ambiguous, invalid, corrupt or incompatible observations fail closed or require suitable re-observation.
- Assess D339-06 executor integration against the existing proof-equivalence contract. Enable only eligible independent positive remote-create verification with exact durable verified effect, reserved ID, account/root/parent/sibling/provenance and content proof, current authority and no weaker permission. Existing complete reconciliation is fallback; never negative proof, update/merge/rename/delete/recovery bypass or independent BASE authority.
- If proof equivalence cannot be established, retain complete reconciliation with documented disposition rather than force optimization. Do not treat a dormant helper or synthetic comparison as proof of production use.
- DEC-365 permits verified scoped Changes continuity as normal planning/refresh observation in the supported personal My Drive regime with unchanged app/grant and policy, retaining independent final authority, all executor safeguards, baseline/periodic/explicit full reconciliation and detected-uncertainty recovery/blocking. No broader scope, global absence claim or guarantee of silent provider-fault detection.
- DEC-363's accepted residual risk is restricted to the same-file revision-check/write interval; no other concurrency, ambiguity, integrity, identity, recovery or safety requirement is waived.
- Retain default-on verified planning, v2-aware rollback, exact pairing isolation, canonical authority, BASE, pending effects, cursor, stable IDs, full/recovery behavior and independent mutation/convergence proofs. No new frozen seam/guard, budget or permission expansion.
- Relevant contract, integration and adversarial tests require PHX-CI qualification and independent review; assess ten-family adequacy in Pass 2 only. No actual installed-state migration, installation, live Drive/vault actions, physical dispatch, master promotion or release authorized here.

## Source binding and authority provenance

Exact production-source snapshot: bf9706bc8ea09c177e4f9d375aaad887f46706a6 (tree 7ec83e4524bc97cf2e533584be4f296b04204793).

Normative provenance at that snapshot: `dev/authority/decision-register.yaml` (DEC-339/363/365/367); `dev/planning/01-target-system/target-system-specification.md` §7.9; `dev/planning/02-workstreams/WS-05-integrated-sync-product/tasks/dec339-activation-migration-2026-11-29.md` BU-02 and completion boundary. These paths are provenance, not permission to read mixed-role content during Pass 1. If additional normative text is needed, retrieve only the exact relevant normative excerpt without opening historical/assessment material. Original detailed BU-02 plan is not a blind-pass input. No change to controlling authority.
