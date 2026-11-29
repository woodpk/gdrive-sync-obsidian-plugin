STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: PASS
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: cbf836ae-c8fa-43f8-816d-2316532f0ab4
- Repository: C:/temp/bbc6c53cd9ee44aaa0ca9244701fa04e/phx-ce4b16da26224f75/w
- Branch:
- Verified HEAD: ccb7c98b002d9c75a6270a5f42edb444db1e61f8
- Verified tree: 2022d289a8ddd0dc3156a1c9b0c150079fda8705
- Expected HEAD: ccb7c98b002d9c75a6270a5f42edb444db1e61f8
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-11-29T16:03:28.3159225Z
- Ended: 2026-11-29T16:07:27.0610948Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- preflight: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- node-preflight: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- node-project-files: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- install: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- typecheck: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- test-focused: FAIL (exit 1; TEST FAILURE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4; reason: Stage 'test-focused' exited unsuccessfully.)
- test: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run cbf836ae-c8fa-43f8-816d-2316532f0ab4; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws07-s09-validation-artifact-20261128
- Source build HEAD requested: ccb7c98b002d9c75a6270a5f42edb444db1e61f8
- Verification checkout HEAD: ccb7c98b002d9c75a6270a5f42edb444db1e61f8
- Evidence publication target: origin/build/ws07-s09-validation-artifact-20261128
