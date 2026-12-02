# WS-07/S09 — validation-only prerelease version consistency (2026-12-02)

## Owner-authorized correction

The Windows and iOS **validation-only** packages for the new test iteration must both visibly report `0.1.20-bvp.6` in their installed Obsidian `manifest.json` files. A Windows validation package that still reports production `0.1.19` is not a correctly versioned candidate, even when its `main.js` is updated. This supersedes only the earlier Windows-manifest-retains-`0.1.19` clause in the S09 INT-01 staging plan; it does **not** change the product shipping version or release policy.

The two validation installations must use byte-identical validation executables built from the same immutable source, matching test-only manifest versions, and source/manifest/artifact-bound build identity records. The tracked shipping `manifest.json`, `package.json`, `package-lock.json`, `versions.json` and normal production `main.js` remain on their previously accepted shipping-version contracts.

## Scope and acceptance constraints

- Modify only the existing BVP validation artifact staging test/selector and the existing repository-controlled PHX-CI operator's explicitly allowed software-only correction branch. Do not change production behavior, authentication, Google Drive, vault, or test-device command interfaces.
- Stage independently named Windows and iOS directories from one exact source with three files each: `main.js`, `manifest.json`, `build-identity.json`. The hashes of corresponding files must match between platforms.
- Bind each identity to its exact artifact and manifest bytes. Reject unexpected versions, missing artifacts, incorrect hashes/source, occupied staging directories and mixed or stale pairs.
- Do not rewrite historical `0.1.20-bvp.5` stage/evidence or misrepresent those bytes as `0.1.20-bvp.6`; the corrected prerelease requires fresh qualification and measured identities.
- Every executable correctness check, build, and staged-artifact assertion runs only within PHX-CI. A source-and-test-qualified candidate requires original published evidence and independent blind-first final review before acceptance.
- No GitHub Actions; no physical dispatch, shipping release, production merge, actual Obsidian installation, migration, or live OAuth/Drive operation is granted by this software-only correction. Installation remains an explicitly controlled, separately approved action.
