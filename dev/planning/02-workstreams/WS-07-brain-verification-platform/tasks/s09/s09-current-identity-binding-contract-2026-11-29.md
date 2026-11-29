# Step 8B — exact staged validation identity binding
Owner continuation 2026-11-29. Step 8A PASS: source 1182bedd252342a25e04dd3a699c31fe49a982a1, tree bec9eba4ccc47a204bbbbb6bd2f851870aeac37f, run 058c81d4-b119-443d-bdbd-8d71f6aef044, original evidence bee8a6847a843b4534e956597a3d87856813b0b1, 13/13, focused 661/661, product 1404/1404. Production main.js hash fc85bd84de3c1fcce41b7d24833e8163e2890d92178e3b3b0d094d0437996291 unchanged from integrated acceptance. PHX-CI focused output:
```json
[
  {
    "platform": "windows",
    "sourceCommit": "1182bedd252342a25e04dd3a699c31fe49a982a1",
    "artifactSize": 1191443,
    "artifactSha256": "d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9",
    "manifestSha256": "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
    "identitySha256": "cf38990d1feeb3d0fc49bec87e07f0c5156f0ad007d905df5d8c08fc6852a91c"
  },
  {
    "platform": "ios",
    "sourceCommit": "1182bedd252342a25e04dd3a699c31fe49a982a1",
    "artifactSize": 1191443,
    "artifactSha256": "d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9",
    "manifestSha256": "8ecbdff88f24c0f0ef45e1643060969440d61ba38d1b9a06d1fd1eddce02cef0",
    "identitySha256": "42b5ec766d9251fdbea58764d13304942a7cafffff8053a3d890f18b1887af6c"
  }
]
```
Preserve original staged Windows and iOS bytes under C:\temp\e82c4f13f0b840dc9ce4ee9523852269\validation-artifacts. New controller qualification MUST NOT stage a new candidate or substitute its own embedded source. R1 BLOCKED evidence preserved. No installation, release, live dispatch, or approval of deployment bytes yet.
## Design / contract
BIND-01 exact immutable pair registry: old OCT pair remains for historical evidence; current pair from original PHX-CI only. Resolve by exact source + artifact + Windows manifest, then bind iOS manifest from same row; reject mixing, unknown IDs, wrong digests or missing per-device proofs. Live new S09A route selects current only; historical windows smoke/recovery unchanged. No caller-defined allowlist.
BIND-02 current approved S09A controller may be a descendant of staged source only if Git proves ancestry and an exact enumerated controller/test/engineering-script and development-record path delta (no production, scenario, shipping manifest, build helper, dependency, frozen governance drift). Publication validation for current dual evidence must apply same narrow delta; historical evidence-only rule retained. The controller source and installed source are separate immutable identities. No unrelated branch or caller-supplied hash override.
BIND-03 existing software-only PHX-CI mode qualifies the new binding against original staged identity, with staging disabled. Future explicit S09A physical branch selection will use the existing operator with exact source, isolated root and device approval. No dispatch without reviewed qualification, separately bound installation and owner consent. Actual controller/mailbox compatibility, Windows/iOS installations, and later physical batteries remain pending. No changes to shipping, plugin runtime, scenario definitions or frozen config. No new PS script.
## Test adequacy
Nominal current and historical pair; negative mixed source/hash/manifest, swapped or omitted device measurements, unknown sources; permitted exact descendant vs forbidden drift, no arbitrary input pin; blocked status retains missing receipt; historical recovery untouched; persistence and evidence frame identity validation; exact route plus private device pseudonyms; unchanged concurrency/lease and scratch gates; existing full regression including native bridge, live executor, shipping guard and artifact build; physical behavior not claimed. Preserve original fixture values and add tests rather than weaken or replace old assertions. PHX-CI-only execution, independent blind-first review of full Step 8 changes before deployment authorization.
