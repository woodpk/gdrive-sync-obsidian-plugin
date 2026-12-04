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

## Core-runner provenance

- Source branch: fix/bvp3-firstsync-inventory-continuity-20261204
- Source build HEAD requested: 83109541f0613411bba9de33c690d4ac3717202f
- Verification checkout HEAD: 83109541f0613411bba9de33c690d4ac3717202f
- Evidence publication target: origin/fix/bvp3-firstsync-inventory-continuity-20261204
