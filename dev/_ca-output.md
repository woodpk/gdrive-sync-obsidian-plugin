STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: FAIL; TEST FAILURE; Stage 'test' exited unsuccessfully.
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: 25fcd108-54de-460f-81d2-f4ab66e712e5
- Repository: C:/temp/brain-bvp3-inventory-phxci-r2/phx-4a2513d9960e461a/w
- Branch:
- Verified HEAD: 83109541f0613411bba9de33c690d4ac3717202f
- Verified tree: 6027c00fe97f4a37f58da5a8524542ff2b1272d7
- Expected HEAD: 83109541f0613411bba9de33c690d4ac3717202f
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-04T14:45:00.5164339Z
- Ended: 2026-12-04T14:47:41.4257749Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- preflight: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- node-preflight: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- node-project-files: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- install: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- typecheck: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- test-focused: FAIL (exit 1; TEST FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Stage 'test-focused' exited unsuccessfully.)
- test: FAIL (exit 1; TEST FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Stage 'test' exited unsuccessfully.)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0); test (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run 25fcd108-54de-460f-81d2-f4ab66e712e5)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 25fcd108-54de-460f-81d2-f4ab66e712e5; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## BVP-3 first-sync inventory continuity — PHX-CI software qualification
- Candidate source SHA: 83109541f0613411bba9de33c690d4ac3717202f
- PHX-CI framework SHA: 4cf0c865c7b189641e2acebc0a6ad757b6f01992
- Exact focused command: node node_modules/typescript/bin/tsc -p tsconfig.test.json && node --test .test-build/tests/integration/dec339-final-provider-composition.test.js
- PHX-CI exit code: 201
- Original PHX-CI evidence head: 5d28e63b619bb9da93fef5b0a36d2947092602fc
- Full console path: C:\Temp\brain-bvp3-inventory-phxci-r2\qualification-console-full.log
- No physical device or Google Drive testing executed.
- The original PHX-CI result under dev/test-results remains authoritative.

--- BEGIN FULL PHX-CI CONSOLE ---
PHX-CI VERIFY
Repository: C:\Temp\brain-bvp3-inventory-qualification
Branch: fix/bvp3-firstsync-inventory-continuity-20261204
Target HEAD: 83109541f0613411bba9de33c690d4ac3717202f
Runtime SHA: 4cf0c865c7b189641e2acebc0a6ad757b6f01992
Base ref: refs/remotes/origin/master
Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
Changed paths: 91
Publication mode: push
Focused test source: explicit

PHX-CI RUN RESULT
Change-set verification: FAIL
Repository verification: FAIL
Overall verification: BLOCKED
Compatibility status: BLOCKED
Task exit code: 201
Source branch: fix/bvp3-firstsync-inventory-continuity-20261204
Source build HEAD: 83109541f0613411bba9de33c690d4ac3717202f
Verification checkout HEAD: 83109541f0613411bba9de33c690d4ac3717202f
Evidence commit: 5d28e63b619bb9da93fef5b0a36d2947092602fc
Evidence published: YES
Control checkout preserved: YES

PHX-CI VERIFIER SUMMARY JSON: {"schemaVersion":1,"kind":"PHX-CI VERIFIER OUTCOME","correlationId":"6df5b422-d1f4-4e81-a993-a1e576e2269e","verificationRunId":"25fcd108-54de-460f-81d2-f4ab66e712e5","phase":"FINAL","changeSet":"FAIL","repository":"FAIL","sut":"FAIL","tooling":"PASS","overall":"BLOCKED","classification":"TEST FAILURE","nativeExitCode":201,"evidencePreserved":true,"evidencePublished":true}

[32;1mVerificationStatus       : [0mBLOCKED
[32;1mChangeSetVerification    : [0mFAIL
[32;1mRepositoryVerification   : [0mFAIL
[32;1mOverallVerification      : [0mBLOCKED
[32;1mTaskExitCode             : [0m201
[32;1mSourceBranch             : [0mfix/bvp3-firstsync-inventory-continuity-20261204
[32;1mSourceBuildHead          : [0m83109541f0613411bba9de33c690d4ac3717202f
[32;1mVerificationCheckoutHead : [0m83109541f0613411bba9de33c690d4ac3717202f
[32;1mEvidenceCommit           : [0m5d28e63b619bb9da93fef5b0a36d2947092602fc
[32;1mRunId                    : [0m25fcd108-54de-460f-81d2-f4ab66e712e5
[32;1mRepositoryIdentity       : [0mwoodpk/gdrive-sync-obsidian-plugin
[32;1mProjectName              : [0mgdrive-sync-obsidian-plugin
[32;1mAdapter                  : [0mnode-typescript
[32;1mPublished                : [0mTrue
[32;1mControlCheckoutPreserved : [0mTrue
[32;1mVerificationWorktree     : [0mC:\Temp\brain-bvp3-inventory-phxci-r2\phx-4a2513d9960e461a\w
[32;1mLocalEvidenceBranch      : [0m
[32;1mPublicationIssue         : [0m
[32;1mCleanupIssue             : [0m

PHX-CI RESULT: BLOCKED (exit code 201)
PHX-CI OPERATOR SUMMARY: correlationId=94cbcb93-6a0e-42bc-99b3-2982a9c7e28b; phase=VERIFIER_EXECUTION; sut=FAIL; tooling=PASS; overall=BLOCKED; nativeExit=201
PHX-CI OPERATOR SUMMARY JSON: {"schemaVersion":1,"kind":"PHX-CI OPERATOR OUTCOME","correlationId":"94cbcb93-6a0e-42bc-99b3-2982a9c7e28b","verificationRunId":null,"phase":"VERIFIER_EXECUTION","changeSet":"FAIL","repository":"FAIL","sut":"FAIL","tooling":"PASS","overall":"BLOCKED","classification":"TEST FAILURE","nativeExitCode":201,"legacyResult":"BLOCKED"}

--- END FULL PHX-CI CONSOLE ---

