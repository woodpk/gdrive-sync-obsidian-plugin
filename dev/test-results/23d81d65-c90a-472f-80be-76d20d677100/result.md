STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: PASS
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: 23d81d65-c90a-472f-80be-76d20d677100
- Repository: C:/temp/00c86c6e063749fe8b8444255774e622/phx-e4d3928e582945f7/w
- Branch:
- Verified HEAD: be1123932f885eb662100eb98d0192d44b54000b
- Verified tree: d616890e7741f0e99b82cb19a0531d35a264c4a5
- Expected HEAD: be1123932f885eb662100eb98d0192d44b54000b
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-01T00:43:08.1696960Z
- Ended: 2026-12-01T00:46:54.0543056Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- preflight: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- node-preflight: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- node-project-files: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- install: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- typecheck: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- test-focused: FAIL (exit 1; TEST FAILURE; run 23d81d65-c90a-472f-80be-76d20d677100; reason: Stage 'test-focused' exited unsuccessfully.)
- test: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 23d81d65-c90a-472f-80be-76d20d677100; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 23d81d65-c90a-472f-80be-76d20d677100; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 23d81d65-c90a-472f-80be-76d20d677100; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run 23d81d65-c90a-472f-80be-76d20d677100)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 23d81d65-c90a-472f-80be-76d20d677100; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws07/s09-dec367-integration
- Source build HEAD requested: be1123932f885eb662100eb98d0192d44b54000b
- Verification checkout HEAD: be1123932f885eb662100eb98d0192d44b54000b
- Evidence publication target: origin/build/ws07/s09-dec367-integration
