STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: PASS
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: bb4a1f45-12fc-492d-8a6a-8530711b777d
- Repository: C:/temp/a72acb2aea6d4634b5e8260cacb87181/phx-b180f962423d4d4b/w
- Branch:
- Verified HEAD: c46705cfcd5a40b4898226ebfe0fdc87b77f14f5
- Verified tree: 48eb9e222b2f7e8a6ba074f7778aae263e75787f
- Expected HEAD: c46705cfcd5a40b4898226ebfe0fdc87b77f14f5
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-01T03:03:09.7832576Z
- Ended: 2026-12-01T03:07:26.2569729Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- preflight: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- node-preflight: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- node-project-files: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- install: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- typecheck: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- test-focused: FAIL (exit 1; TEST FAILURE; run bb4a1f45-12fc-492d-8a6a-8530711b777d; reason: Stage 'test-focused' exited unsuccessfully.)
- test: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run bb4a1f45-12fc-492d-8a6a-8530711b777d; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run bb4a1f45-12fc-492d-8a6a-8530711b777d; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run bb4a1f45-12fc-492d-8a6a-8530711b777d; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run bb4a1f45-12fc-492d-8a6a-8530711b777d)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run bb4a1f45-12fc-492d-8a6a-8530711b777d; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws07/s09-dec367-integration
- Source build HEAD requested: c46705cfcd5a40b4898226ebfe0fdc87b77f14f5
- Verification checkout HEAD: c46705cfcd5a40b4898226ebfe0fdc87b77f14f5
- Evidence publication target: origin/build/ws07/s09-dec367-integration
