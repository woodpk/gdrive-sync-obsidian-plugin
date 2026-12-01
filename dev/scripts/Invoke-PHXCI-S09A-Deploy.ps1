# INT03 software-only preparation. No deployment, device access or rebuilding
# of the original staged validation pair. PHX-CI owns every executable check.
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[0-9a-f]{40}$')]
  [string]$ExpectedSourceSha
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$code = 1
$root = ''
$previous = [Environment]::GetEnvironmentVariable('BVP_INT03_PREPARE_ROOT','Process')
try {
  if ($PSVersionTable.PSVersion.Major -lt 7) { throw 'PowerShell 7 is required.' }
  $repo = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
  $root = Split-Path -Parent $repo
  if ($root -cnotmatch '^C:\\temp\\[a-f0-9]{32}$') { throw 'Expected isolated C:\temp GUID root.' }
  if (Test-Path -LiteralPath (Join-Path $root 'int03-installation')) { throw 'Prior preparation is preserved; use a new isolated run root.' }
  $env:BVP_INT03_PREPARE_ROOT = $root
  $operator = Join-Path $PSScriptRoot 'Invoke-PHXCI-S09-WindowsRelayCorrection.ps1'
  $hostExe = Join-Path $PSHOME 'pwsh.exe'
  & $hostExe -NoLogo -NoProfile -NonInteractive -File $operator -ExpectedSourceSha $ExpectedSourceSha -SoftwareOnlyBranch 'build/ws07/s09-dec367-integration'
  $code = $LASTEXITCODE
} catch {
  Write-Host ('INT03_PREPARATION_BLOCKED: ' + $_.Exception.Message)
  $code = 1
} finally {
  if ($null -eq $previous) { Remove-Item Env:BVP_INT03_PREPARE_ROOT -ErrorAction SilentlyContinue }
  else { $env:BVP_INT03_PREPARE_ROOT = $previous }
  Write-Host ('INT03_PHXCI_EXIT_CODE=' + $code)
  Write-Host ('INT03_WORKSPACE=' + $root)
  Write-Host 'No installation, live migration or physical dispatch authorized or performed.'
}
exit $code
