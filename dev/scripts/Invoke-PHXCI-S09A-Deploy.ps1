# INT03 software-only preparation. No deployment, device access or rebuilding
# of the original staged validation pair. PHX-CI owns every executable check.
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[0-9a-f]{40}$')]
  [string]$ExpectedSourceSha,
  [string]$InstallationRequestFile
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (Get-Variable PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) { $PSNativeCommandUseErrorActionPreference = $false }
$code = 1
$root = ''
try {
  if ($PSVersionTable.PSVersion.Major -lt 7) { throw 'PowerShell 7 is required.' }
  $repo = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
  $root = Split-Path -Parent $repo
  if ($root -cnotmatch '^C:\\temp\\[a-f0-9]{32}$') { throw 'Expected isolated C:\temp GUID root.' }
  # A fresh control workspace contains only its repository checkout.
  # The PHX-CI consumer owns the specific kit path and collision checks.
  $otherEntries = @(Get-ChildItem -LiteralPath $root -Force | Where-Object { $_.FullName -ne $repo })
  if ($otherEntries.Count -ne 0) { throw 'Prior workspace contents are preserved; use a new isolated run root.' }
  Write-Host 'BVP PHX-CI controlled installation preparation or separately approved operation; physical battery dispatch disabled.'
  $operator = Join-Path $PSScriptRoot 'Invoke-PHXCI-S09-WindowsRelayCorrection.ps1'
  # The existing operator assigns global LASTEXITCODE rather than calling exit.
  # Invoke in this child host so its reported exit is preserved, not masked by -File.
  $global:LASTEXITCODE = 1
  if ($InstallationRequestFile) {
    & $operator -ExpectedSourceSha $ExpectedSourceSha -SoftwareOnlyBranch 'build/ws07/s09-dec367-integration' -InstallationRequestFile $InstallationRequestFile
  } else {
    & $operator -ExpectedSourceSha $ExpectedSourceSha -SoftwareOnlyBranch 'build/ws07/s09-dec367-integration' -PrepareInt03InstallationKit
  }
  $code = $LASTEXITCODE
} catch {
  Write-Host ('INT03_PREPARATION_BLOCKED: ' + $_.Exception.Message)
  $code = 1
} finally {
  Write-Host ('INT03_PHXCI_EXIT_CODE=' + $code)
  Write-Host ('INT03_WORKSPACE=' + $root)
  if ($InstallationRequestFile) { Write-Host 'Operation requested; no runtime startup, live migration or physical battery dispatch authorized.' }
  else { Write-Host 'No installation, live migration or physical dispatch authorized or performed.' }
}
exit $code
