# BRAIN 0.1.20-bvp.6: publish the verified existing GitHub draft.
# Uses the accepted Git checkout and already uploaded, hash-verified assets.
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$Repo = 'woodpk/gdrive-sync-obsidian-plugin'
$Branch = 'fix/ws07-s09-local-bvp6-release-publisher-20261202'
$Tag = '0.1.20-bvp.6'
$ReleaseId = 466682073
$AcceptedSha = '177b4ab42e3ed730efad902997456aa0aa62387c'
$AcceptedTree = '7609f84269da790e215a6285eddbd8180db0a29a'
$Pins = [ordered]@{
  'main.js' = 'dbe2468a204a587853eeee7fe6a967d822ed5997a18e925ef04054edab71ddfe'
  'manifest.json' = 'f6c02466d55b47e2cfb55c5efc9fee5d4ca32d5626048f5e22dfe45fbb2b2fef'
  'build-identity.json' = 'c4a88d333c5b28ed168182c53cf1dbf521b7f6c9c8c1e415670826230408d48d'
  'release-sha256.txt' = '6512118a2f2b81df3414185ec12cc7533dc69e6bf20863b657c45ea9e3cd56df'
}
$Root = 'C:\Temp\brain-bvp6-release-publisher-20261202'
$Publisher = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$AcceptedLocal = Join-Path $Root 'qualified-source-node-path-repair-v2'
$Evidence = Join-Path $Publisher 'dev\_ca-output.md'
$LogDir = Join-Path $Root 'logs'
$Log = Join-Path $LogDir ('publish-existing-draft-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
$Passed = $false
$EvidencePassed = $false
$TranscriptStarted = $false
$Failure = ''

function Invoke-Checked {
  param([string]$Exe, [string[]]$Arguments)
  Write-Host ('COMMAND: ' + $Exe + ' ' + ($Arguments -join ' '))
  $raw = @(& $Exe @Arguments 2>&1)
  $rc = $LASTEXITCODE
  $value = ($raw | ForEach-Object { $_.ToString() }) -join [Environment]::NewLine
  if ($value) { Write-Host $value }
  Write-Host ('EXIT_CODE: ' + $rc)
  if ($rc -ne 0) { throw ('Command failed (exit ' + $rc + '): ' + $Exe) }
  return $value.Trim()
}
function Read-Release {
  return (Invoke-Checked -Exe 'gh' -Arguments @('api',"repos/$Repo/releases/$ReleaseId") | ConvertFrom-Json)
}
function Confirm-Assets {
  param($Release)
  if (@($Release.assets).Count -ne $Pins.Count) { throw 'Unexpected number of release assets.' }
  foreach ($name in $Pins.Keys) {
    $one = @($Release.assets | Where-Object { $_.name -ceq $name })
    if ($one.Count -ne 1 -or $one[0].state -cne 'uploaded' -or
        $one[0].digest -cne ('sha256:' + $Pins[$name])) {
      throw ('Release asset SHA-256/state mismatch: ' + $name)
    }
    Write-Host ('ASSET_VERIFIED=' + $name + ' ' + $one[0].digest)
  }
}

New-Item -Path $LogDir -ItemType Directory -Force | Out-Null
try {
  Start-Transcript -LiteralPath $Log -ErrorAction Stop | Out-Null
  $TranscriptStarted = $true
  Write-Host '=== PUBLISH BRAIN 0.1.20-bvp.6 — EXISTING VERIFIED DRAFT ==='
  Write-Host ('QUALIFIED_SOURCE=' + $AcceptedSha)
  Write-Host ('DRAFT_ID=' + $ReleaseId)
  foreach ($exe in @('git','gh')) {
    if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { throw ('Missing tool: ' + $exe) }
  }
  if ((Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'branch','--show-current')) -cne $Branch) {
    throw 'Publisher is not on expected branch.'
  }
  if ((Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'remote','get-url','origin')) -cne
      'https://github.com/woodpk/gdrive-sync-obsidian-plugin.git') {
    throw 'Publisher origin mismatch.'
  }
  if (-not (Test-Path -LiteralPath (Join-Path $AcceptedLocal '.git'))) {
    throw 'Previously retrieved exact source checkout is missing.'
  }
  if ((Invoke-Checked -Exe 'git' -Arguments @('-C',$AcceptedLocal,'rev-parse','HEAD')) -cne $AcceptedSha -or
      (Invoke-Checked -Exe 'git' -Arguments @('-C',$AcceptedLocal,'rev-parse','HEAD^{tree}')) -cne $AcceptedTree) {
    throw 'Previously retrieved exact source SHA or tree differs.'
  }
  $ref = Invoke-Checked -Exe 'gh' -Arguments @('api',"repos/$Repo/git/ref/tags/$Tag") | ConvertFrom-Json
  if ($ref.object.type -cne 'commit' -or $ref.object.sha -cne $AcceptedSha) {
    throw 'GitHub release tag does not point to accepted source.'
  }
  Write-Host '--- EXACT RELEASE AND FOUR UPLOADED ASSETS ---'
  $before = Read-Release
  if ($before.id -ne $ReleaseId -or $before.tag_name -cne $Tag -or
      $before.target_commitish -cne $AcceptedSha -or -not $before.prerelease) {
    throw 'Existing release does not have expected ID, tag, source or prerelease status.'
  }
  Confirm-Assets -Release $before
  if ($before.draft) {
    Write-Host 'PUBLISHING_EXISTING_DRAFT_BY_RELEASE_ID'
    $patchFile = Join-Path $Root 'publish-existing-draft.json'
    @{ draft=$false; prerelease=$true; name="BRAIN BVP $Tag (test only)" } |
      ConvertTo-Json -Depth 3 | Set-Content -LiteralPath $patchFile -Encoding utf8NoBOM
    $null = Invoke-Checked -Exe 'gh' -Arguments @(
      'api','--method','PATCH',"repos/$Repo/releases/$ReleaseId",'--input',$patchFile
    )
  } else {
    Write-Host 'RELEASE_ALREADY_PUBLISHED'
  }
  $after = Read-Release
  if ($after.draft -or -not $after.prerelease -or $after.id -ne $ReleaseId -or
      $after.tag_name -cne $Tag -or $after.target_commitish -cne $AcceptedSha) {
    throw 'Post-publication GitHub release identity/status mismatch.'
  }
  Confirm-Assets -Release $after
  Write-Host '--- CHECK DISCOVERY VIA GITHUB RELEASES LIST ---'
  $shown = $false
  for ($i=1;$i -le 12;$i++) {
    $all = Invoke-Checked -Exe 'gh' -Arguments @('api',"repos/$Repo/releases?per_page=100") | ConvertFrom-Json
    $entries = @($all | Where-Object { $_.tag_name -ceq $Tag -and -not $_.draft })
    $shown = ($entries.Count -eq 1 -and $entries[0].id -eq $ReleaseId)
    Write-Host ('RELEASE_LIST_ATTEMPT_' + $i + '=' + $shown)
    if ($shown) { break }
    Start-Sleep -Seconds 3
  }
  if (-not $shown) { throw 'GitHub Releases list still omits published .6; BRAT discovery blocked.' }
  $public = @(Invoke-RestMethod -Method Get -Uri "https://api.github.com/repos/$Repo/releases?per_page=100" -Headers @{
    'Accept'='application/vnd.github+json'
    'User-Agent'='BRAIN-Public-Release-Visibility'
  } -ErrorAction Stop)
  $publicEntries = @($public | Where-Object { $_.tag_name -ceq $Tag -and -not $_.draft })
  if ($publicEntries.Count -ne 1 -or $publicEntries[0].id -ne $ReleaseId) {
    throw 'Public release list does not expose published .6.'
  }
  Write-Host 'BRAT_PUBLIC_RELEASE_LIST=PASS'
  Write-Host ("RELEASE_URL=https://github.com/$Repo/releases/tag/$Tag")
  $Passed = $true
} catch {
  $Failure = $_.Exception.Message
  Write-Host ('PUBLICATION_BLOCKED=' + $Failure) -ForegroundColor Red
} finally {
  if ($TranscriptStarted) { Stop-Transcript | Out-Null }
  try {
    $transcript = Get-Content -LiteralPath $Log -Raw
    $record = @(
      ''
      '---'
      '## BRAIN existing-draft publication'
      ('Date: '+(Get-Date -Format 'yyyy-MM-dd HH:mm:ss K'))
      ('Accepted source: '+$AcceptedSha)
      ('Release ID: '+$ReleaseId)
      ('Result: '+$(if ($Passed) {'PASS'} else {'BLOCKED'}))
      ('Failure: '+$(if ($Failure) {$Failure} else {'none'}))
      ('Complete transcript: '+$Log)
      'BEGIN TRANSCRIPT'
      $transcript
      'END TRANSCRIPT'
    ) -join [Environment]::NewLine
    Add-Content -LiteralPath $Evidence -Value $record -Encoding utf8
    Write-Host ('EVIDENCE_FILE=' + $Evidence)
    $staged = Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'diff','--cached','--name-only')
    if ($staged) { throw 'Unrelated staged changes prevent evidence commit.' }
    $null = Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'add','--','dev/_ca-output.md')
    $null = Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'commit','-m','evidence(bvp): publish existing .6 draft')
    $null = Invoke-Checked -Exe 'git' -Arguments @('-C',$Publisher,'push','origin',("HEAD:refs/heads/$Branch"))
    Write-Host 'EVIDENCE_COMMIT_PUSH=PASS'
    $EvidencePassed = $true
  } catch {
    Write-Host ('EVIDENCE_BLOCKED=' + $_.Exception.Message) -ForegroundColor Red
  }
}
Write-Host '=== FINAL STATUS ==='
Write-Host ('PUBLICATION=' + $(if ($Passed) {'PASS'} else {'BLOCKED'}))
Write-Host ('EVIDENCE=' + $(if ($EvidencePassed) {'PASS'} else {'BLOCKED'}))
Write-Host ('LOG=' + $Log)
if (-not $Passed -or -not $EvidencePassed) {
  throw 'Publication and evidence not both complete; see full log.'
}
Write-Host 'FINAL_STATUS=PASS'
