STATUS: COMPLETE

# phx-ci evidence - gdrive-sync-obsidian-plugin

## Verification summary

- Change-set verification: PASS
- Repository verification: PASS
- Overall verification: PASS

- Framework version: 0.2.0-dev.2
- Run ID: ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca
- Repository: C:/temp/c6b07a6a9c4e4ef39d772d20f9b68a21/phx-8ab684b87489470f/w
- Branch:
- Verified HEAD: 177b4ab42e3ed730efad902997456aa0aa62387c
- Verified tree: 7609f84269da790e215a6285eddbd8180db0a29a
- Expected HEAD: 177b4ab42e3ed730efad902997456aa0aa62387c
- Base SHA: 31a664f9b3361503c693f8a52a58d24d1b292d11
- Task version: 3.53.1
- OS: Microsoft Windows NT 10.0.26200.0
- PowerShell: 7.6.10
- git: git version 2.52.0.windows.1
- node: v22.23.2
- npm: 10.9.8
- nodeExecutable: C:\Program Files\nodejs\node.exe
- npmExecutable: C:\Program Files\nodejs\npm.cmd
- Started: 2026-12-02T13:05:06.9785801Z
- Ended: 2026-12-02T13:10:30.4713537Z

## Ordered stages

- authority-check: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- preflight: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- node-preflight: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- node-project-files: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- install: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- typecheck: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- test-focused: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- test: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- artifact-preparation: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- build: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- artifacts: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- check: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)
- repository-check: PASS (exit 0; NONE; run ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca)

## Artifacts

- main.js: 1103217 bytes; SHA-256 a833473ed188b0b97b560b53125daafc58e42a5e3352e6406326cad47e99efc6

Final verdict: COMPLETE

---
## BRAIN 0.1.20-bvp.6 local release publication
Date: 2026-12-02 13:33:21 -05:00
Qualified source SHA: 177b4ab42e3ed730efad902997456aa0aa62387c
Original PHX-CI run: ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca
Release outcome: BLOCKED
Failure detail: Command returned 1: npm --prefix C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source ci --no-audit --no-fund
Full console transcript: C:\Temp\brain-bvp6-release-publisher-20261202\logs\release-20261202-133301.log
BEGIN COMPLETE TERMINAL TRANSCRIPT
**********************
PowerShell transcript start
Start time: 20261202133301
Username: WDKNG-OFFICE\woodpk
RunAs User: WDKNG-OFFICE\woodpk
Configuration Name: 
Machine: WDKNG-OFFICE (Microsoft Windows NT 10.0.26200.0)
Host Application: C:\Program Files\PowerShell\7\pwsh.dll -NoLogo -NoProfile -File C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo\dev\scripts\Publish-BRAIN-BVP6-Prerelease.ps1
Process ID: 48676
PSVersion: 7.6.10
PSEdition: Core
GitCommitId: 7.6.10
OS: Microsoft Windows 10.0.26200
Platform: Win32NT
PSCompatibleVersions: 1.0, 2.0, 3.0, 4.0, 5.0, 5.1, 6.0, 7.0
PSRemotingProtocolVersion: 2.4
SerializationVersion: 1.1.0.1
WSManStackVersion: 3.0
**********************
=== BRAIN 0.1.20-bvp.6 — LOCAL RELEASE PUBLISHER ===
ACCEPTED_SOURCE=177b4ab42e3ed730efad902997456aa0aa62387c
ACCEPTED_TREE=7609f84269da790e215a6285eddbd8180db0a29a
ORIGINAL_PHXCI_RUN=ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca
WORKSPACE=C:\Temp\brain-bvp6-release-publisher-20261202
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo branch --show-current
fix/ws07-s09-local-bvp6-release-publisher-20261202
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo remote get-url origin
https://github.com/woodpk/gdrive-sync-obsidian-plugin.git
EXIT_CODE: 0
COMMAND: gh auth status
github.com
  Γ£ô Logged in to github.com account woodpk (keyring)
  - Active account: true
  - Git operations protocol: https
  - Token: gho_************************************
  - Token scopes: 'gist', 'read:org', 'repo', 'workflow'
EXIT_CODE: 0
COMMAND: gh api repos/woodpk/gdrive-sync-obsidian-plugin --jq .full_name
woodpk/gdrive-sync-obsidian-plugin
EXIT_CODE: 0
--- STEP 1: CLONE/FETCH AND CHECK OUT EXACT QUALIFIED SOURCE ---
COMMAND: git clone --no-checkout --branch fix/ws07-s09-bvp-prerelease-version-consistency-20261202 https://github.com/woodpk/gdrive-sync-obsidian-plugin.git C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source
Cloning into 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source'...
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source fetch origin +refs/heads/fix/ws07-s09-bvp-prerelease-version-consistency-20261202:refs/remotes/origin/fix/ws07-s09-bvp-prerelease-version-consistency-20261202
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source checkout --detach 177b4ab42e3ed730efad902997456aa0aa62387c
HEAD is now at 177b4ab4 fix(s09): permit isolated PHX-CI-only restaging of corrected prerelease pair
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source rev-parse HEAD
177b4ab42e3ed730efad902997456aa0aa62387c
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source rev-parse HEAD^{tree}
7609f84269da790e215a6285eddbd8180db0a29a
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source status --porcelain --untracked-files=no
EXIT_CODE: 0
--- STEP 2: CHECK EXISTING REMOTE RELEASE TAG ---
COMMAND: gh api repos/woodpk/gdrive-sync-obsidian-plugin/git/ref/tags/0.1.20-bvp.6
{"ref":"refs/tags/0.1.20-bvp.6","node_id":"REF_kwDOUBoUmbZyZWZzL3RhZ3MvMC4xLjIwLWJ2cC42","url":"https://api.github.com/repos/woodpk/gdrive-sync-obsidian-plugin/git/refs/tags/0.1.20-bvp.6","object":{"sha":"177b4ab42e3ed730efad902997456aa0aa62387c","type":"commit","url":"https://api.github.com/repos/woodpk/gdrive-sync-obsidian-plugin/git/commits/177b4ab42e3ed730efad902997456aa0aa62387c"}}
EXIT_CODE: 0
--- STEP 3: REPRODUCE EXACT ACCEPTED NONSHIPPING FILES ---
COMMAND: node --version
v22.23.2
EXIT_CODE: 0
COMMAND: npm --version
10.9.8
EXIT_CODE: 0
COMMAND: npm --prefix C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source ci --no-audit --no-fund
npm warn cleanup Failed to remove some directories [
npm warn cleanup   [
npm warn cleanup     '\\\\?\\C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@types',
npm warn cleanup     [Error: EPERM: operation not permitted, rmdir 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\@types\estree'] {
npm warn cleanup       errno: -4048,
npm warn cleanup       code: 'EPERM',
npm warn cleanup       syscall: 'rmdir',
npm warn cleanup       path: 'C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@types\\estree'
npm warn cleanup     }
npm warn cleanup   ],
npm warn cleanup   [
npm warn cleanup     '\\\\?\\C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules',
npm warn cleanup     [Error: EPERM: operation not permitted, rmdir 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\@codemirror\view'] {
npm warn cleanup       errno: -4048,
npm warn cleanup       code: 'EPERM',
npm warn cleanup       syscall: 'rmdir',
npm warn cleanup       path: 'C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@codemirror\\view'
npm warn cleanup     }
npm warn cleanup   ]
npm warn cleanup ]
npm error code 1
npm error path C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\esbuild
npm error command failed
npm error command C:\WINDOWS\system32\cmd.exe /d /s /c node install.js
npm error 'node' is not recognized as an internal or external command,
npm error operable program or batch file.
npm error A complete log of this run can be found in: C:\Users\woodpk\AppData\Local\npm-cache\_logs\2026-12-02T18_33_15_248Z-debug-0.log
npm warn cleanup Failed to remove some directories [
npm warn cleanup   [
npm warn cleanup     '\\\\?\\C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@types',
npm warn cleanup     [Error: EPERM: operation not permitted, rmdir 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\@types\estree'] {
npm warn cleanup       errno: -4048,
npm warn cleanup       code: 'EPERM',
npm warn cleanup       syscall: 'rmdir',
npm warn cleanup       path: 'C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@types\\estree'
npm warn cleanup     }
npm warn cleanup   ],
npm warn cleanup   [
npm warn cleanup     '\\\\?\\C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules',
npm warn cleanup     [Error: EPERM: operation not permitted, rmdir 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\@codemirror\view'] {
npm warn cleanup       errno: -4048,
npm warn cleanup       code: 'EPERM',
npm warn cleanup       syscall: 'rmdir',
npm warn cleanup       path: 'C:\\Temp\\brain-bvp6-release-publisher-20261202\\qualified-source\\node_modules\\@codemirror\\view'
npm warn cleanup     }
npm warn cleanup   ]
npm warn cleanup ]
npm error code 1
npm error path C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source\node_modules\esbuild
npm error command failed
npm error command C:\WINDOWS\system32\cmd.exe /d /s /c node install.js
npm error 'node' is not recognized as an internal or external command,
npm error operable program or batch file.
npm error A complete log of this run can be found in: C:\Users\woodpk\AppData\Local\npm-cache\_logs\2026-12-02T18_33_15_248Z-debug-0.log
EXIT_CODE: 1
PS>TerminatingError(): "Command returned 1: npm --prefix C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source ci --no-audit --no-fund"
RELEASE_BLOCKED=Command returned 1: npm --prefix C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source ci --no-audit --no-fund
**********************
PowerShell transcript end
End time: 20261202133321
**********************

END COMPLETE TERMINAL TRANSCRIPT


---
## BRAIN 0.1.20-bvp.6 local release publication
Date: 2026-12-02 13:42:04 -05:00
Qualified source SHA: 177b4ab42e3ed730efad902997456aa0aa62387c
Original PHX-CI run: ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca
Release outcome: BLOCKED
Failure detail: Command returned 1: cmd.exe /d /c node --version
Full console transcript: C:\Temp\brain-bvp6-release-publisher-20261202\logs\release-20261202-134156.log
BEGIN COMPLETE TERMINAL TRANSCRIPT
**********************
PowerShell transcript start
Start time: 20261202134156
Username: WDKNG-OFFICE\woodpk
RunAs User: WDKNG-OFFICE\woodpk
Configuration Name: 
Machine: WDKNG-OFFICE (Microsoft Windows NT 10.0.26200.0)
Host Application: C:\Program Files\PowerShell\7\pwsh.dll -NoLogo -NoProfile -File C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo\dev\scripts\Publish-BRAIN-BVP6-Prerelease.ps1
Process ID: 57376
PSVersion: 7.6.10
PSEdition: Core
GitCommitId: 7.6.10
OS: Microsoft Windows 10.0.26200
Platform: Win32NT
PSCompatibleVersions: 1.0, 2.0, 3.0, 4.0, 5.0, 5.1, 6.0, 7.0
PSRemotingProtocolVersion: 2.4
SerializationVersion: 1.1.0.1
WSManStackVersion: 3.0
**********************
=== BRAIN 0.1.20-bvp.6 — LOCAL RELEASE PUBLISHER ===
ACCEPTED_SOURCE=177b4ab42e3ed730efad902997456aa0aa62387c
ACCEPTED_TREE=7609f84269da790e215a6285eddbd8180db0a29a
ORIGINAL_PHXCI_RUN=ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca
WORKSPACE=C:\Temp\brain-bvp6-release-publisher-20261202
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo branch --show-current
fix/ws07-s09-local-bvp6-release-publisher-20261202
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\publisher-repo remote get-url origin
https://github.com/woodpk/gdrive-sync-obsidian-plugin.git
EXIT_CODE: 0
COMMAND: gh auth status
github.com
  Γ£ô Logged in to github.com account woodpk (keyring)
  - Active account: true
  - Git operations protocol: https
  - Token: gho_************************************
  - Token scopes: 'gist', 'read:org', 'repo', 'workflow'
EXIT_CODE: 0
COMMAND: gh api repos/woodpk/gdrive-sync-obsidian-plugin --jq .full_name
woodpk/gdrive-sync-obsidian-plugin
EXIT_CODE: 0
--- STEP 1: CLONE/FETCH AND CHECK OUT EXACT QUALIFIED SOURCE ---
COMMAND: git clone --no-checkout --branch fix/ws07-s09-bvp-prerelease-version-consistency-20261202 https://github.com/woodpk/gdrive-sync-obsidian-plugin.git C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2
Cloning into 'C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2'...
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2 fetch origin +refs/heads/fix/ws07-s09-bvp-prerelease-version-consistency-20261202:refs/remotes/origin/fix/ws07-s09-bvp-prerelease-version-consistency-20261202
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2 checkout --detach 177b4ab42e3ed730efad902997456aa0aa62387c
HEAD is now at 177b4ab4 fix(s09): permit isolated PHX-CI-only restaging of corrected prerelease pair
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2 rev-parse HEAD
177b4ab42e3ed730efad902997456aa0aa62387c
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2 rev-parse HEAD^{tree}
7609f84269da790e215a6285eddbd8180db0a29a
EXIT_CODE: 0
COMMAND: git -C C:\Temp\brain-bvp6-release-publisher-20261202\qualified-source-node-path-repair-v2 status --porcelain --untracked-files=no
EXIT_CODE: 0
--- STEP 2: CHECK EXISTING REMOTE RELEASE TAG ---
COMMAND: gh api repos/woodpk/gdrive-sync-obsidian-plugin/git/ref/tags/0.1.20-bvp.6
{"ref":"refs/tags/0.1.20-bvp.6","node_id":"REF_kwDOUBoUmbZyZWZzL3RhZ3MvMC4xLjIwLWJ2cC42","url":"https://api.github.com/repos/woodpk/gdrive-sync-obsidian-plugin/git/refs/tags/0.1.20-bvp.6","object":{"sha":"177b4ab42e3ed730efad902997456aa0aa62387c","type":"commit","url":"https://api.github.com/repos/woodpk/gdrive-sync-obsidian-plugin/git/commits/177b4ab42e3ed730efad902997456aa0aa62387c"}}
EXIT_CODE: 0
--- STEP 3: REPRODUCE EXACT ACCEPTED NONSHIPPING FILES ---
COMMAND: node -p process.execPath
C:\Program Files\nodejs\node.exe
EXIT_CODE: 0
NODE_EXECUTABLE=C:\Program Files\nodejs\node.exe
NODE_DIRECTORY_ADDED_TO_CHILD_PATH=C:\Program Files\nodejs
COMMAND: node --version
v22.23.2
EXIT_CODE: 0
COMMAND: cmd.exe /d /c node --version
'node' is not recognized as an internal or external command,
operable program or batch file.
EXIT_CODE: 1
PS>TerminatingError(): "Command returned 1: cmd.exe /d /c node --version"
RELEASE_BLOCKED=Command returned 1: cmd.exe /d /c node --version
**********************
PowerShell transcript end
End time: 20261202134204
**********************

END COMPLETE TERMINAL TRANSCRIPT

