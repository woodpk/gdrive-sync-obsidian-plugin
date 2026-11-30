STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: PASS
- Repository verification: FAIL; TEST FAILURE; Stage 'test' exited unsuccessfully.
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: ea475881-cd2c-4302-9310-bb6319d92d8f
- Repository: C:/temp/12cfaf8a87894653938697073f690265/phx-3cbd911dc4a741d6/w
- Branch:
- Verified HEAD: b3df40fc906ed0ae7d4b1876e53184f2892397f2
- Verified tree: 17f76ff667ffdf8c14cd6a81e2e7f4cf01cfb1ed
- Expected HEAD: b3df40fc906ed0ae7d4b1876e53184f2892397f2
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-11-30T04:16:57.9825834Z
- Ended: 2026-11-30T04:21:01.3615539Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- preflight: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- node-preflight: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- node-project-files: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- install: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- typecheck: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- test-focused: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- test: FAIL (exit 1; TEST FAILURE; run ea475881-cd2c-4302-9310-bb6319d92d8f; reason: Stage 'test' exited unsuccessfully.)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run ea475881-cd2c-4302-9310-bb6319d92d8f; reason: Dependent stage was not executed: test (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run ea475881-cd2c-4302-9310-bb6319d92d8f; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run ea475881-cd2c-4302-9310-bb6319d92d8f; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run ea475881-cd2c-4302-9310-bb6319d92d8f)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run ea475881-cd2c-4302-9310-bb6319d92d8f; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws05/dec339-activation-migration-20261129
- Source build HEAD requested: b3df40fc906ed0ae7d4b1876e53184f2892397f2
- Verification checkout HEAD: b3df40fc906ed0ae7d4b1876e53184f2892397f2
- Evidence publication target: origin/build/ws05/dec339-activation-migration-20261129
