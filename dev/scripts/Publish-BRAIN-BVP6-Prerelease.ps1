# BRAIN BVP 0.1.20-bvp.6 — local publication of already qualified artifacts.
# Run as: pwsh -NoLogo -NoProfile -File dev/scripts/Publish-BRAIN-BVP6-Prerelease.ps1
[CmdletBinding()]
param([switch]$SkipEvidencePush)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$Repo = 'woodpk/gdrive-sync-obsidian-plugin'
$Remote = 'https://github.com/woodpk/gdrive-sync-obsidian-plugin.git'
$PublisherBranch = 'fix/ws07-s09-local-bvp6-release-publisher-20261202'
$SourceBranch = 'fix/ws07-s09-bvp-prerelease-version-consistency-20261202'
$SourceSha = '177b4ab42e3ed730efad902997456aa0aa62387c'
$SourceTree = '7609f84269da790e215a6285eddbd8180db0a29a'
$Tag = '0.1.20-bvp.6'
$RunId = 'ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca'
$Expected = [ordered]@{
 'main.js'='dbe2468a204a587853eeee7fe6a967d822ed5997a18e925ef04054edab71ddfe'
 'manifest.json'='f6c02466d55b47e2cfb55c5efc9fee5d4ca32d5626048f5e22dfe45fbb2b2fef'
 'build-identity.json'='c4a88d333c5b28ed168182c53cf1dbf521b7f6c9c8c1e415670826230408d48d'
 'release-sha256.txt'='6512118a2f2b81df3414185ec12cc7533dc69e6bf20863b657c45ea9e3cd56df'
}
$Work = 'C:\Temp\brain-bvp6-release-publisher-20261202'
$Source = Join-Path $Work 'qualified-source-node-path-repair-v2' # New immutable-source checkout; preserve the failed npm install directory.
$Assets = Join-Path $Work 'release-assets'
$Controller = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$Evidence = Join-Path $Controller 'dev\_ca-output.md'
$LogDir = Join-Path $Work 'logs'
$Log = Join-Path $LogDir ('release-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
$OldEnv = @{}
$started = $false
$releasePass = $false
$evidencePass = $false
$errorMessage = ''

function Run {
 param([string]$Tool,[string[]]$A,[switch]$Missing404)
 Write-Host ('COMMAND: '+$Tool+' '+($A -join ' '))
 $raw = @(& $Tool @A 2>&1)
 $rc = $LASTEXITCODE
 $value = ($raw | ForEach-Object { $_.ToString() }) -join [Environment]::NewLine
 if ($value) { Write-Host $value }
 Write-Host ('EXIT_CODE: '+$rc)
 if ($rc -eq 0) { return $value.Trim() }
 if ($Missing404 -and $value -match '(?i)(HTTP 404|404 Not Found)') { return $null }
 throw ('Command returned '+$rc+': '+$Tool+' '+($A -join ' '))
}
function VerifyHash {
 param([string]$Path,[string]$Pin)
 if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { throw ('File missing: '+$Path) }
 $hash = (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash.ToLowerInvariant()
 Write-Host ('SHA256: '+$hash+' '+$Path)
 if ($hash -cne $Pin) { throw ('File SHA-256 differs from accepted PHX-CI: '+$Path) }
}
function ReleaseById {
 param([long]$Id)
 return ((Run gh @('api',("repos/$Repo/releases/"+$Id))) | ConvertFrom-Json)
}
function AssertAssets {
 param($R)
 if (@($R.assets).Count -ne 4) { throw ('Release asset count != 4; actual='+@($R.assets).Count) }
 foreach ($name in $Expected.Keys) {
   $matches = @($R.assets | Where-Object { $_.name -ceq $name })
   if ($matches.Count -ne 1 -or $matches[0].state -cne 'uploaded' -or $matches[0].digest -cne ('sha256:'+$Expected[$name])) {
     throw ('Release asset identity mismatch: '+$name)
   }
   Write-Host ('RELEASE_ASSET_VERIFIED='+$name+' '+$matches[0].digest)
 }
}

New-Item -Path $LogDir -ItemType Directory -Force | Out-Null
try {
 Start-Transcript -LiteralPath $Log | Out-Null
 $started = $true
 Write-Host '=== BRAIN 0.1.20-bvp.6 — LOCAL RELEASE PUBLISHER ==='
 Write-Host ('ACCEPTED_SOURCE='+$SourceSha)
 Write-Host ('ACCEPTED_TREE='+$SourceTree)
 Write-Host ('ORIGINAL_PHXCI_RUN='+$RunId)
 Write-Host ('WORKSPACE='+$Work)
 foreach ($tool in @('git','gh','node','npm')) {
   if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw ('Required tool missing: '+$tool) }
 }
 if ((Run git @('-C',$Controller,'branch','--show-current')) -cne $PublisherBranch) {
   throw ('Controller must be checked out on '+$PublisherBranch)
 }
 if ((Run git @('-C',$Controller,'remote','get-url','origin')) -cne $Remote) {
   throw 'Controller Git origin is not expected repository.'
 }
 $null = Run gh @('auth','status')
 if ((Run gh @('api',("repos/"+$Repo),'--jq','.full_name')) -cne $Repo) {
   throw 'Connected GitHub account cannot identify expected repository.'
 }

 Write-Host '--- STEP 1: CLONE/FETCH AND CHECK OUT EXACT QUALIFIED SOURCE ---'
 if (-not (Test-Path -LiteralPath $Source)) {
   $null = Run git @('clone','--no-checkout','--branch',$SourceBranch,$Remote,$Source)
 } else {
   if ((Run git @('-C',$Source,'remote','get-url','origin')) -cne $Remote) {
     throw 'Existing fixed source workspace points at an unexpected repository.'
   }
   if (Run git @('-C',$Source,'status','--porcelain','--untracked-files=no')) {
     throw 'Existing fixed source workspace has tracked modifications.'
   }
 }
 $refspec = '+refs/heads/'+$SourceBranch+':refs/remotes/origin/'+$SourceBranch
 $null = Run git @('-C',$Source,'fetch','origin',$refspec)
 $null = Run git @('-C',$Source,'checkout','--detach',$SourceSha)
 if ((Run git @('-C',$Source,'rev-parse','HEAD')) -cne $SourceSha) { throw 'Source commit mismatch.' }
 if ((Run git @('-C',$Source,'rev-parse','HEAD^{tree}')) -cne $SourceTree) { throw 'Source tree mismatch.' }
 if (Run git @('-C',$Source,'status','--porcelain','--untracked-files=no')) { throw 'Dirty source checkout.' }

 Write-Host '--- STEP 2: CHECK EXISTING REMOTE RELEASE TAG ---'
 $tagInfo = (Run gh @('api',("repos/"+$Repo+"/git/ref/tags/"+$Tag))) | ConvertFrom-Json
 if ($tagInfo.object.type -cne 'commit' -or $tagInfo.object.sha -cne $SourceSha) {
   throw 'Remote tag does not point to accepted source. Tag will NOT be moved.'
 }

 Write-Host '--- STEP 3: REPRODUCE EXACT ACCEPTED NONSHIPPING FILES ---'
 # PowerShell can resolve a node shim even when npm's cmd.exe lifecycle cannot.
 # Resolve the actual running Node binary and explicitly put its directory on the inherited PATH.
 $nodeExec = (Run node @('-p','process.execPath')).Trim()
 if (-not (Test-Path -LiteralPath $nodeExec -PathType Leaf)) {
   throw ('Node reported a missing executable: '+$nodeExec)
 }
 if ([IO.Path]::GetFileName($nodeExec) -ine 'node.exe') {
   throw ('Node process.execPath did not resolve node.exe: '+$nodeExec)
 }
 $nodeDir = [IO.Path]::GetDirectoryName($nodeExec)
 if ([string]::IsNullOrWhiteSpace($nodeDir)) { throw 'Could not determine node.exe directory.' }
 $OldEnv['PATH'] = [Environment]::GetEnvironmentVariable('PATH','Process')
 $env:PATH = $nodeDir + [IO.Path]::PathSeparator + $env:PATH
 Write-Host ('NODE_EXECUTABLE='+$nodeExec)
 Write-Host ('NODE_DIRECTORY_ADDED_TO_CHILD_PATH='+$nodeDir)
 if ((Run node @('--version')) -cne 'v22.23.2') { throw 'Requires Node v22.23.2.' }
 # npm invokes install scripts through cmd.exe on Windows; check that runtime explicitly.
 $childVersion = (Run cmd.exe @('/d','/c','node --version')).Trim()
 Write-Host ('CMD_CHILD_NODE_VERSION='+$childVersion)
 if ($childVersion -cne 'v22.23.2') {
   throw ('cmd.exe still cannot locate the exact Node runtime: '+$childVersion)
 }
 if ((Run npm @('--version')) -cne '10.9.8') { throw 'Requires npm 10.9.8.' }
 foreach ($key in @('BVP_VALIDATION_PRERELEASE_VERSION','BVP_DEC359_LIVE_RUN','BVP_VALIDATION_STAGE_ROOT','BVP_VALIDATION_STAGE_SOURCE')) {
   $OldEnv[$key] = [Environment]::GetEnvironmentVariable($key,'Process')
 }
 $env:BVP_VALIDATION_PRERELEASE_VERSION = $Tag
 $env:BVP_DEC359_LIVE_RUN = 'NO'
 [Environment]::SetEnvironmentVariable('BVP_VALIDATION_STAGE_ROOT',$null,'Process')
 [Environment]::SetEnvironmentVariable('BVP_VALIDATION_STAGE_SOURCE',$null,'Process')
 # Discard only dependencies from any interrupted attempt in this disposable source clone.
 # The previous failed workspace remains intact for troubleshooting.
 $modulesDir = Join-Path $Source 'node_modules'
 if (Test-Path -LiteralPath $modulesDir) {
   Write-Host ('CLEARING_PREVIOUS_PARTIAL_DEPENDENCIES='+$modulesDir)
   try { Remove-Item -LiteralPath $modulesDir -Recurse -Force -ErrorAction Stop }
   catch { throw ('Cannot clear partial node_modules in disposable workspace: '+$_.Exception.Message) }
   if (Test-Path -LiteralPath $modulesDir) { throw 'Partial node_modules directory could not be fully removed.' }
 }
 $null = Run npm @('--prefix',$Source,'ci','--no-audit','--no-fund')
 Push-Location $Source
 try {
   $null = Run node @((Join-Path $Source 'node_modules\typescript\bin\tsc'),'-p','test-platform/tsconfig.json')
   $null = Run node @((Join-Path $Source '.test-build\bvp\test-platform\src\build-validation-artifact.js'))
 } finally { Pop-Location }
 if (Run git @('-C',$Source,'status','--porcelain','--untracked-files=no')) { throw 'Tracked source changed during build.' }
 $Built = Join-Path $Source '.test-build\bvp-live-device\plugin'
 New-Item -Path $Assets -ItemType Directory -Force | Out-Null
 foreach ($name in @('main.js','manifest.json','build-identity.json')) {
   $from = Join-Path $Built $name
   $dest = Join-Path $Assets $name
   VerifyHash $from $Expected[$name]
   if (-not (Test-Path -LiteralPath $dest)) { Copy-Item -LiteralPath $from -Destination $dest }
   VerifyHash $dest $Expected[$name]
 }
 $manifest = Get-Content -LiteralPath (Join-Path $Assets 'manifest.json') -Raw | ConvertFrom-Json
 $identity = Get-Content -LiteralPath (Join-Path $Assets 'build-identity.json') -Raw | ConvertFrom-Json
 if ($manifest.id -cne 'brain-google-drive-sync' -or $manifest.version -cne $Tag) {
   throw 'Obsidian manifest version or plugin ID mismatch.'
 }
 if ($identity.sourceCommit -cne $SourceSha -or $identity.artifactSha256 -cne $Expected['main.js'] -or
     $identity.manifestSha256 -cne $Expected['manifest.json'] -or $identity.artifactSize -ne 1198771) {
   throw 'Build identity mismatch.'
 }
 $checksum = Join-Path $Assets 'release-sha256.txt'
 if (-not (Test-Path -LiteralPath $checksum)) {
   $lines = @('main.js','manifest.json','build-identity.json') | ForEach-Object { $Expected[$_]+ '  '+$_ }
   Set-Content -LiteralPath $checksum -Value $lines -Encoding utf8NoBOM
 }
 VerifyHash $checksum $Expected['release-sha256.txt']
 $names = @(Get-ChildItem -LiteralPath $Assets -File | ForEach-Object {$_.Name} | Sort-Object)
 if (Compare-Object @($Expected.Keys | Sort-Object) $names) { throw 'Unexpected asset file in local staging.' }
 Write-Host 'ACCEPTED_ARTIFACT_REPRODUCTION=PASS'

 Write-Host '--- STEP 4: DIRECT PUBLIC RELEASE CREATION USING GITHUB REST (NO EXPLICIT DRAFT) ---'
 $old = Run gh @('api',("repos/"+$Repo+"/releases/tags/"+$Tag)) -Missing404
 if ($null -eq $old) {
   $notes = "TEST ONLY — BRAIN BVP $Tag. Frozen source $SourceSha; tree $SourceTree. Original PHX-CI run $RunId (13/13 stages, 665/665 focused tests, 1413/1413 product tests PASS). Independent Reviewer PASS WITH MINOR FINDINGS. No physical installation, migration, production promotion or OAuth/Drive authorization."
   $payloadFile = Join-Path $Work 'release-create-request.json'
   $payload = @{
     tag_name=$Tag; target_commitish=$SourceSha; name="BRAIN BVP $Tag (test only)"
     body=$notes; draft=$false; prerelease=$true; make_latest='false'
   }
   $payload | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $payloadFile -Encoding utf8NoBOM
   $release = (Run gh @('api','--method','POST',("repos/"+$Repo+"/releases"),'--input',$payloadFile)) | ConvertFrom-Json
   Write-Host ('CREATED_RELEASE_ID='+$release.id)
 } else {
   $release = $old | ConvertFrom-Json
   Write-Host ('EXISTING_RELEASE_ID='+$release.id)
 }
 if ($release.draft -or -not $release.prerelease -or $release.tag_name -cne $Tag -or
     $release.target_commitish -cne $SourceSha) { throw 'Release metadata conflicts with accepted version.' }
 $releaseId = [long]$release.id
 if ($releaseId -le 0) { throw 'Invalid release ID.' }
 $record = ReleaseById $releaseId
 foreach ($name in $Expected.Keys) {
   $assetsForName = @($record.assets | Where-Object {$_.name -ceq $name})
   if ($assetsForName.Count -gt 1) { throw ('Duplicate asset '+$name) }
   if ($assetsForName.Count -eq 1) {
     if ($assetsForName[0].digest -cne ('sha256:'+$Expected[$name])) {
       throw ('Existing remote asset differs: '+$name)
     }
   } else {
     $null = Run gh @('release','upload',$Tag,(Join-Path $Assets $name),'--repo',$Repo)
     $record = ReleaseById $releaseId
   }
 }
 $published = ReleaseById $releaseId
 AssertAssets $published
 if ($published.draft -or -not $published.prerelease -or $published.tag_name -cne $Tag) {
   throw 'Release is not a published prerelease.'
 }
 if (((Run gh @('api',("repos/"+$Repo+"/git/ref/tags/"+$Tag))) | ConvertFrom-Json).object.sha -cne $SourceSha) {
   throw 'Remote release tag changed.'
 }

 Write-Host '--- STEP 5: VERIFY AUTHENTICATED AND PUBLIC RELEASE LISTING USED BY BRAT ---'
 $inList = $false
 for ($attempt=1;$attempt -le 12;$attempt++) {
   $all = (Run gh @('api',("repos/"+$Repo+"/releases?per_page=100"))) | ConvertFrom-Json
   $found = @($all | Where-Object {$_.tag_name -ceq $Tag})
   $inList = ($found.Count -eq 1 -and $found[0].id -eq $releaseId)
   Write-Host ('AUTHENTICATED_RELEASE_LIST_ATTEMPT_'+$attempt+'='+$inList)
   if ($inList) { break }
   Start-Sleep -Seconds 3
 }
 if (-not $inList) { throw 'GitHub releases listing still omits tag. BRAT visibility BLOCKED.' }
 $publicUri = 'https://api.github.com/repos/'+$Repo+'/releases?per_page=100'
 $public = @(Invoke-RestMethod -Uri $publicUri -Method Get -Headers @{
   'Accept'='application/vnd.github+json'; 'User-Agent'='BRAIN-BVP6-Local-Publisher'
 })
 $visible = @($public | Where-Object {$_.tag_name -ceq $Tag})
 if ($visible.Count -ne 1 -or $visible[0].id -ne $releaseId) {
   throw 'Public GitHub release list omits .6; BRAT readiness BLOCKED.'
 }
 Write-Host 'BRAT_PUBLIC_RELEASE_LIST=PASS'
 Write-Host ('RELEASE_ID='+$releaseId)
 Write-Host ("RELEASE_URL=https://github.com/$Repo/releases/tag/$Tag")
 $releasePass = $true
} catch {
 $errorMessage = $_.Exception.Message
 Write-Host ('RELEASE_BLOCKED='+$errorMessage) -ForegroundColor Red
} finally {
 foreach ($key in $OldEnv.Keys) {
   [Environment]::SetEnvironmentVariable($key,$OldEnv[$key],'Process')
 }
 if ($started) { Stop-Transcript | Out-Null }
 try {
   $text = Get-Content -LiteralPath $Log -Raw
   $section = @(
     ''
     '---'
     '## BRAIN 0.1.20-bvp.6 local release publication'
     ('Date: '+(Get-Date -Format 'yyyy-MM-dd HH:mm:ss K'))
     ('Qualified source SHA: '+$SourceSha)
     ('Original PHX-CI run: '+$RunId)
     ('Release outcome: '+$(if($releasePass){'PASS'}else{'BLOCKED'}))
     ('Failure detail: '+$(if($errorMessage){$errorMessage}else{'none'}))
     ('Full console transcript: '+$Log)
     'BEGIN COMPLETE TERMINAL TRANSCRIPT'
     $text
     'END COMPLETE TERMINAL TRANSCRIPT'
     ''
   ) -join [Environment]::NewLine
   Add-Content -LiteralPath $Evidence -Value $section -Encoding utf8
   Write-Host ('COMPLETE_EVIDENCE_WRITTEN='+$Evidence)
   if (-not $SkipEvidencePush) {
     if (Run git @('-C',$Controller,'diff','--cached','--name-only')) { throw 'Other files already staged; cannot safely commit evidence.' }
     $null = Run git @('-C',$Controller,'add','--','dev/_ca-output.md')
     $null = Run git @('-C',$Controller,'commit','-m',("evidence(bvp): local "+$Tag+" release publication attempt"))
     $null = Run git @('-C',$Controller,'push','origin',("HEAD:refs/heads/"+$PublisherBranch))
     Write-Host 'EVIDENCE_COMMIT_PUSH=PASS'
   } else { Write-Host 'EVIDENCE_PUSH_SKIPPED_BY_FLAG' }
   $evidencePass = $true
 } catch {
   Write-Host ('EVIDENCE_PERSISTENCE_BLOCKED='+$_.Exception.Message) -ForegroundColor Red
   Write-Host ('TRANSCRIPT_PRESERVED='+$Log)
 }
}
Write-Host ('RELEASE_RESULT='+$(if($releasePass){'PASS'}else{'BLOCKED'}))
Write-Host ('EVIDENCE_RESULT='+$(if($evidencePass){'PASS'}else{'BLOCKED'}))
Write-Host ('FULL_LOG='+$Log)
Write-Host ('LOCAL_RELEASE_ASSETS='+$Assets)
if (-not $releasePass -or -not $evidencePass) {
 throw 'Release publication or evidence persistence incomplete; examine full transcript.'
}
Write-Host 'FINAL_STATUS=PASS — exact accepted release visible to BRAT; evidence persisted.'
