STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: BLOCKED; DEPENDENCY FAILURE; Dependent stage was not executed: typecheck (prerequisite is not an executed PASS with native exit 0)
- Repository verification: BLOCKED; DEPENDENCY FAILURE; Dependent stage was not executed: typecheck (prerequisite is not an executed PASS with native exit 0)
- Overall verification: BLOCKED; PRODUCT FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: e827fb45-78aa-4c05-866e-cb41e3ffe567
- Repository: C:/temp/brain-bvp3-inventory-phxci/phx-6f7b04b10e3c4261/w
- Branch:
- Verified HEAD: f66c8f84703edc0bdee9591db737a9768365b352
- Verified tree: cf736d97fe4d13bb5d11289a69bad6b062c7817a
- Expected HEAD: f66c8f84703edc0bdee9591db737a9768365b352
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-04T14:33:31.4150722Z
- Ended: 2026-12-04T14:33:59.9744584Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- preflight: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- node-preflight: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- node-project-files: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- install: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- typecheck: FAIL (exit 2; PRODUCT FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Stage 'typecheck' exited unsuccessfully.)
- test-focused: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: typecheck (prerequisite is not an executed PASS with native exit 0))
- test: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: typecheck (prerequisite is not an executed PASS with native exit 0))
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: typecheck (prerequisite is not an executed PASS with native exit 0); test-focused (prerequisite is not an executed PASS with native exit 0); test (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run e827fb45-78aa-4c05-866e-cb41e3ffe567)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run e827fb45-78aa-4c05-866e-cb41e3ffe567; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: PRODUCT FAILURE

## BVP-3 first-sync inventory continuity — PHX-CI software qualification
- Candidate source SHA: f66c8f84703edc0bdee9591db737a9768365b352
- PHX-CI framework SHA: 4cf0c865c7b189641e2acebc0a6ad757b6f01992
- Exact focused command: node node_modules/typescript/bin/tsc -p tsconfig.test.json && node --test .test-build/tests/integration/dec339-final-provider-composition.test.js
- PHX-CI exit code: 201
- Original PHX-CI evidence head: 9d8cdedf49fbb6062cdc56c2c31f746ca36f789b
- Full console path: C:\Temp\brain-bvp3-inventory-phxci\qualification-console-full.log
- No physical device or Google Drive testing executed.
- The original PHX-CI result under dev/test-results remains authoritative.

--- BEGIN FULL PHX-CI CONSOLE ---
PHX-CI VERIFY
Repository: C:\Temp\brain-bvp3-inventory-qualification
Branch: fix/bvp3-firstsync-inventory-continuity-20261204
Target HEAD: f66c8f84703edc0bdee9591db737a9768365b352
Runtime SHA: 4cf0c865c7b189641e2acebc0a6ad757b6f01992
Base ref: refs/remotes/origin/master
Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
Changed paths: 87
Publication mode: push
Focused test source: explicit

PHX-CI RUN RESULT
Change-set verification: BLOCKED
Repository verification: BLOCKED
Overall verification: BLOCKED
Compatibility status: BLOCKED
Task exit code: 201
Source branch: fix/bvp3-firstsync-inventory-continuity-20261204
Source build HEAD: f66c8f84703edc0bdee9591db737a9768365b352
Verification checkout HEAD: f66c8f84703edc0bdee9591db737a9768365b352
Evidence commit: 9d8cdedf49fbb6062cdc56c2c31f746ca36f789b
Evidence published: YES
Control checkout preserved: YES

PHX-CI VERIFIER SUMMARY JSON: {"schemaVersion":1,"kind":"PHX-CI VERIFIER OUTCOME","correlationId":"7d8cc477-190b-4f90-aafe-5c9bd164a383","verificationRunId":"e827fb45-78aa-4c05-866e-cb41e3ffe567","phase":"FINAL","changeSet":"BLOCKED","repository":"BLOCKED","sut":"BLOCKED","tooling":"PASS","overall":"BLOCKED","classification":"UNCLASSIFIED","nativeExitCode":201,"evidencePreserved":true,"evidencePublished":true}

[32;1mVerificationStatus       : [0mBLOCKED
[32;1mChangeSetVerification    : [0mBLOCKED
[32;1mRepositoryVerification   : [0mBLOCKED
[32;1mOverallVerification      : [0mBLOCKED
[32;1mTaskExitCode             : [0m201
[32;1mSourceBranch             : [0mfix/bvp3-firstsync-inventory-continuity-20261204
[32;1mSourceBuildHead          : [0mf66c8f84703edc0bdee9591db737a9768365b352
[32;1mVerificationCheckoutHead : [0mf66c8f84703edc0bdee9591db737a9768365b352
[32;1mEvidenceCommit           : [0m9d8cdedf49fbb6062cdc56c2c31f746ca36f789b
[32;1mRunId                    : [0me827fb45-78aa-4c05-866e-cb41e3ffe567
[32;1mRepositoryIdentity       : [0mwoodpk/gdrive-sync-obsidian-plugin
[32;1mProjectName              : [0mgdrive-sync-obsidian-plugin
[32;1mAdapter                  : [0mnode-typescript
[32;1mPublished                : [0mTrue
[32;1mControlCheckoutPreserved : [0mTrue
[32;1mVerificationWorktree     : [0mC:\Temp\brain-bvp3-inventory-phxci\phx-6f7b04b10e3c4261\w
[32;1mLocalEvidenceBranch      : [0m
[32;1mPublicationIssue         : [0m
[32;1mCleanupIssue             : [0m

PHX-CI RESULT: BLOCKED (exit code 201)
PHX-CI OPERATOR SUMMARY: correlationId=c1f6db40-1a62-49b3-9846-c9f7093a1b27; phase=VERIFIER_EXECUTION; sut=BLOCKED; tooling=PASS; overall=BLOCKED; nativeExit=201
PHX-CI OPERATOR SUMMARY JSON: {"schemaVersion":1,"kind":"PHX-CI OPERATOR OUTCOME","correlationId":"c1f6db40-1a62-49b3-9846-c9f7093a1b27","verificationRunId":null,"phase":"VERIFIER_EXECUTION","changeSet":"BLOCKED","repository":"BLOCKED","sut":"BLOCKED","tooling":"PASS","overall":"BLOCKED","classification":"FRAMEWORK FAILURE","nativeExitCode":201,"legacyResult":"BLOCKED"}

--- END FULL PHX-CI CONSOLE ---

