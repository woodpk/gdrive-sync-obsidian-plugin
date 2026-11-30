STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: PASS
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: 6972afce-a8b5-4e41-b41f-cc207496b47a
- Repository: C:/temp/dff900e864474d718efa810dfac55d7c/phx-f596ae51af43446b/w
- Branch:
- Verified HEAD: 932f2ae780ff15096c5282a8bce6dab5486c983b
- Verified tree: d4e7c9463dfb17bd994363c0212e7088816ba841
- Expected HEAD: 932f2ae780ff15096c5282a8bce6dab5486c983b
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-11-29T05:43:26.9152754Z
- Ended: 2026-11-29T05:47:25.5758251Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- preflight: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- node-preflight: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- node-project-files: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- install: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- typecheck: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- test-focused: FAIL (exit 1; TEST FAILURE; run 6972afce-a8b5-4e41-b41f-cc207496b47a; reason: Stage 'test-focused' exited unsuccessfully.)
- test: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 6972afce-a8b5-4e41-b41f-cc207496b47a; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 6972afce-a8b5-4e41-b41f-cc207496b47a; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 6972afce-a8b5-4e41-b41f-cc207496b47a; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run 6972afce-a8b5-4e41-b41f-cc207496b47a)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 6972afce-a8b5-4e41-b41f-cc207496b47a; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: build/ws07-s09-validation-artifact-20261128
- Source build HEAD requested: 932f2ae780ff15096c5282a8bce6dab5486c983b
- Verification checkout HEAD: 932f2ae780ff15096c5282a8bce6dab5486c983b
- Evidence publication target: origin/build/ws07-s09-validation-artifact-20261128
