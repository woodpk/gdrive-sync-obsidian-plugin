STATUS: BLOCKED

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: FAIL; TEST FAILURE; Stage 'test-focused' exited unsuccessfully.
- Repository verification: PASS
- Overall verification: BLOCKED; TEST FAILURE; Promotion requires PASS for both change-set and repository verification.

- Framework version: 0.2.0-dev.2
- Run ID: 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb
- Repository: C:/temp/55ef91323a43c96a936f3d88ce5628ae/phx-4e5c2f6ed4a24cc4/w
- Branch:
- Verified HEAD: 55ef91323a43c96a936f3d88ce5628ae6cb4abbe
- Verified tree: 340458da4dc27bffc45604f13dc3e3da0fdf3774
- Expected HEAD: 55ef91323a43c96a936f3d88ce5628ae6cb4abbe
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-04T02:20:54.0613229Z
- Ended: 2026-12-04T02:25:08.0597387Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- preflight: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- node-preflight: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- node-project-files: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- install: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- typecheck: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- test-focused: FAIL (exit 1; TEST FAILURE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb; reason: Stage 'test-focused' exited unsuccessfully.)
- test: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- artifact-preparation: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb; reason: Dependent stage was not executed: test-focused (prerequisite is not an executed PASS with native exit 0))
- build: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb; reason: Dependent stage was not executed: artifact-preparation (prerequisite is not an executed PASS with native exit 0))
- artifacts: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb; reason: Dependent stage was not executed: build (prerequisite is not an executed PASS with native exit 0))
- check: PASS (exit 0; NONE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb)
- repository-check: BLOCKED (exit not executed; DEPENDENCY FAILURE; run 233f0dce-0ff0-4b87-bdd6-dc4a2279dedb; reason: Dependent stage was not executed: artifacts (prerequisite is not an executed PASS with native exit 0))

## Artifacts

- None recorded for current run

Final verdict: BLOCKED
Failure classification: TEST FAILURE

## Core-runner provenance

- Source branch: fix/ws07-s09a-bvp6-binding-20261203
- Source build HEAD requested: 55ef91323a43c96a936f3d88ce5628ae6cb4abbe
- Verification checkout HEAD: 55ef91323a43c96a936f3d88ce5628ae6cb4abbe
- Evidence publication target: origin/fix/ws07-s09a-bvp6-binding-20261203
