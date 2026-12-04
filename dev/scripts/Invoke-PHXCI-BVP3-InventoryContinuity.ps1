# Pinned, software-only PHX-CI qualification of the BVP-3 post-first-sync repair.
# Does not touch any installed Obsidian vault, Google account or physical battery.
[CmdletBinding()]
param(
  [ValidatePattern('^[0-9a-f]{40}$')]
  [string]$ExpectedSourceSha
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (Get-Variable PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) {
  $PSNativeCommandUseErrorActionPreference = $false
}
$branch = 'fix/bvp3-firstsync-inventory-continuity-20261204'
$repo = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..')).TrimEnd([char[]]@('\', '/'))
$expectedRepo = 'C:\Temp\brain-bvp3-inventory-qualification'
$runRoot = 'C:\Temp\brain-bvp3-inventory-phxci-r3'
$logFile = Join-Path $runRoot 'qualification-console-full.log'
$framework = '4cf0c865c7b189641e2acebc0a6ad757b6f01992'
$phx = Join-Path $env:LOCALAPPDATA ('PHX-CI\runtimes\' + $framework + '\scripts\Invoke-PhxCi.ps1')
$focused = 'node node_modules/typescript/bin/tsc -p tsconfig.test.json && node --test .test-build/tests/integration/dec339-final-provider-composition.test.js'
$exitCode = 1
$phxExit = -1
$sourceSha = ''
$publishedHead = ''
$evidenceCommit = ''
$priorClass = [Environment]::GetEnvironmentVariable('BVP_CHANGE_CLASS', 'Process')
$priorPurpose = [Environment]::GetEnvironmentVariable('BRAIN_ARTIFACT_PURPOSE', 'Process')
try {
  Write-Host '=== BVP-3 SOFTWARE-ONLY PHX-CI QUALIFICATION ==='
  if ($repo -cne $expectedRepo) { throw "Unexpected checkout path: $repo" }
  if (-not (Test-Path -LiteralPath $phx -PathType Leaf)) { throw "Pinned PHX-CI runtime missing: $phx" }
  if (Test-Path -LiteralPath $logFile) { throw "Prior qualification attempt preserved; refuse unreviewed rerun: $logFile" }
  $origin = @(& git.exe -C $repo remote get-url origin)
  if ($LASTEXITCODE -ne 0 -or $origin.Count -ne 1 -or $origin[0].Trim() -cnotin @('https://github.com/woodpk/gdrive-sync-obsidian-plugin','https://github.com/woodpk/gdrive-sync-obsidian-plugin.git')) { throw 'Unexpected Git remote.' }
  $active = @(& git.exe -C $repo branch --show-current)
  if ($LASTEXITCODE -ne 0 -or $active.Count -ne 1 -or $active[0].Trim() -cne $branch) { throw 'Incorrect checkout branch.' }
  $dirty = @(& git.exe -C $repo status --porcelain=v1 --untracked-files=all)
  if ($LASTEXITCODE -ne 0 -or $dirty.Count -ne 0) { throw 'Checkout dirty; do not qualify.' }
  & git.exe -C $repo fetch origin ('+refs/heads/' + $branch + ':refs/remotes/origin/' + $branch) '+refs/heads/master:refs/remotes/origin/master'
  if ($LASTEXITCODE -ne 0) { throw 'Remote branch fetch failed.' }
  $sourceSha = (& git.exe -C $repo rev-parse HEAD).Trim()
  if ($LASTEXITCODE -ne 0 -or $sourceSha -cnotmatch '^[0-9a-f]{40}$') { throw 'Invalid source SHA.' }
  $remote = (& git.exe -C $repo rev-parse ('refs/remotes/origin/' + $branch)).Trim()
  if ($LASTEXITCODE -ne 0 -or $sourceSha -cne $remote) { throw 'Local and remote source differ.' }
  if ($ExpectedSourceSha -and $ExpectedSourceSha -cne $sourceSha) { throw 'Owner-pinned source differs from remote.' }
  Write-Host ('SOURCE_SHA=' + $sourceSha)
  Write-Host ('PHXCI_FRAMEWORK_SHA=' + $framework)
  Write-Host ('FOCUSED_TEST_COMMAND=' + $focused)
  Write-Host 'PHYSICAL_DISPATCH=NO'
  [void](New-Item -Path $runRoot -ItemType Directory -Force)
  $env:BVP_CHANGE_CLASS = 'ordinary'
  $env:BRAIN_ARTIFACT_PURPOSE = 'development'
  $hostExe = Join-Path $PSHOME 'pwsh.exe'
  if (-not (Test-Path -LiteralPath $hostExe)) { throw 'PowerShell 7 executable is missing.' }
  & $hostExe -NoLogo -NoProfile -NonInteractive -File $phx -RepoRoot $repo -Branch $branch -BaseRef 'origin/master' -PublicationMode push -FocusedTestCommand $focused -TempRoot $runRoot -Diagnostic *> $logFile
  $phxExit = $LASTEXITCODE
  Write-Host ('PHXCI_EXIT_CODE=' + $phxExit)
  Write-Host '=== FULL PHX-CI CONSOLE OUTPUT ==='
  if (Test-Path -LiteralPath $logFile) { Get-Content -LiteralPath $logFile | ForEach-Object { Write-Host $_ } }
  & git.exe -C $repo fetch origin ('+refs/heads/' + $branch + ':refs/remotes/origin/' + $branch)
  if ($LASTEXITCODE -ne 0) { throw 'Unable to fetch published PHX-CI evidence.' }
  & git.exe -C $repo merge --ff-only ('refs/remotes/origin/' + $branch)
  if ($LASTEXITCODE -ne 0) { throw 'Could not fast-forward to PHX-CI evidence.' }
  $publishedHead = (& git.exe -C $repo rev-parse HEAD).Trim()
  $changed = @(& git.exe -C $repo diff --name-only $sourceSha $publishedHead)
  if ($LASTEXITCODE -ne 0 -or @($changed | Where-Object { $_ -cnotmatch '^dev/(_ca-output\.(md|json)|test-results/)' }).Count -ne 0) {
    throw 'Published branch changed implementation or tests; do not append evidence.'
  }
  $evidencePath = Join-Path $repo 'dev\_ca-output.md'
  if (-not (Test-Path -LiteralPath $evidencePath -PathType Leaf)) { throw 'Missing canonical evidence file.' }
  $terminal = if (Test-Path -LiteralPath $logFile) { Get-Content -LiteralPath $logFile -Raw } else { 'Terminal output unavailable.' }
  $report = @(
    ''
    '## BVP-3 first-sync inventory continuity — PHX-CI software qualification'
    ('- Candidate source SHA: ' + $sourceSha)
    ('- PHX-CI framework SHA: ' + $framework)
    ('- Exact focused command: ' + $focused)
    ('- PHX-CI exit code: ' + $phxExit)
    ('- Original PHX-CI evidence head: ' + $publishedHead)
    ('- Full console path: ' + $logFile)
    '- No physical device or Google Drive testing executed.'
    '- The original PHX-CI result under dev/test-results remains authoritative.'
    ''
    '--- BEGIN FULL PHX-CI CONSOLE ---'
    $terminal
    '--- END FULL PHX-CI CONSOLE ---'
    ''
  ) -join [Environment]::NewLine
  Add-Content -LiteralPath $evidencePath -Encoding utf8 -Value $report
  & git.exe -C $repo add -- dev/_ca-output.md
  if ($LASTEXITCODE -ne 0) { throw 'Evidence staging failed.' }
  & git.exe -C $repo commit -m 'evidence: retain BVP-3 inventory PHX-CI terminal results'
  if ($LASTEXITCODE -ne 0) { throw 'Evidence commit failed.' }
  $evidenceCommit = (& git.exe -C $repo rev-parse HEAD).Trim()
  & git.exe -C $repo push origin ('HEAD:refs/heads/' + $branch)
  if ($LASTEXITCODE -ne 0) { throw 'Evidence push failed; preserve local commit and log.' }
  $exitCode = if ($phxExit -eq 0) { 0 } else { $phxExit }
} catch {
  Write-Host ('QUALIFICATION_BLOCKED=' + $_.Exception.Message)
} finally {
  if ($null -eq $priorClass) { Remove-Item Env:\BVP_CHANGE_CLASS -ErrorAction SilentlyContinue } else { $env:BVP_CHANGE_CLASS = $priorClass }
  if ($null -eq $priorPurpose) { Remove-Item Env:\BRAIN_ARTIFACT_PURPOSE -ErrorAction SilentlyContinue } else { $env:BRAIN_ARTIFACT_PURPOSE = $priorPurpose }
  Write-Host ('SOURCE_SHA=' + $sourceSha)
  Write-Host ('PHXCI_EXIT_CODE=' + $phxExit)
  Write-Host ('PHXCI_PUBLICATION_HEAD=' + $publishedHead)
  Write-Host ('EVIDENCE_COMMIT=' + $evidenceCommit)
  Write-Host ('COMPLETE_LOG=' + $logFile)
  Write-Host ('SCRIPT_EXIT_CODE=' + $exitCode)
  Write-Host 'REVIEWER_ACCEPTANCE=NOT_YET_ESTABLISHED'
  $global:LASTEXITCODE = $exitCode
}
