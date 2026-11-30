STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: PASS
- Repository verification: FAIL; TEST FAILURE; Stage 'test' exited unsuccessfully.
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: 111e5734-8b04-4675-b033-060edcef01c7
- Repository: C:/temp/a0ba2201520e436ea471364256910bbd/phx-cf23184709e244fb/w
- Branch:
- Verified HEAD: ec58c2e8063bef38c53a393349295e386700e7f6
- Verified tree: a1755552917c8dc61552f80391609e7716937310
- Expected HEAD: ec58c2e8063bef38c53a393349295e386700e7f6
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-11-30T12:29:38.1835589Z
- Ended: 2026-11-30T12:33:29.5261345Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- preflight: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- node-preflight: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- node-project-files: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- install: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- typecheck: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- test-focused: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- test: FAIL (exit 1; TEST FAILURE; run 111e5734-8b04-4675-b033-060edcef01c7; reason: Stage 'test' exited unsuccessfully.)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 111e5734-8b04-4675-b033-060edcef01c7; reason: Dependent stage was not executed: test (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 111e5734-8b04-4675-b033-060edcef01c7; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 111e5734-8b04-4675-b033-060edcef01c7; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run 111e5734-8b04-4675-b033-060edcef01c7)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 111e5734-8b04-4675-b033-060edcef01c7; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws05/dec367/bu02-d339-06
- Source build HEAD requested: ec58c2e8063bef38c53a393349295e386700e7f6
- Verification checkout HEAD: ec58c2e8063bef38c53a393349295e386700e7f6
- Evidence publication target: origin/build/ws05/dec367/bu02-d339-06
