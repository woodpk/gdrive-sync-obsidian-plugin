/**
 * S09A PHX-CI test-first physical bridge contract.
 * Deliberately no real devices, Drive operations, or physical dispatch.
 * Covers the approved observation-only dual-device readiness battery.
 */
import { deepStrictEqual, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync, existsSync, unlinkSync, linkSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { resolve, join } from "node:path";
import { getLiveBattery } from "./batteries/battery-registry";
import { scenarioDefinitionDigest } from "../src/scenario/scenario-checkpoint";
import { S09A_CURRENT_VALIDATION_ARTIFACTS, S09A_VALIDATION_ARTIFACTS, resolveS09AValidationArtifacts, currentS09AControllerPathsAllowed, isCurrentS09AArtifact } from "./batteries/s09a-validation-artifacts";
import {
  prepareS09AInstallationKit, operateInt03Disposable, captureInt03DisposableBinding, int03OperationAuthority, int03PrivateRequestWorkspace, operateInt03DisposableRequest, buildLiveRunnerArguments, publicPhysicalDeviceId,
  projectPhysicalDualReadinessResultForEvidence,
  type BridgeAttempt, type LiveRunnerPaths,
} from "./batteries/phxci-physical-bridge";

const battery = getLiveBattery("s09a-dual-device-readiness");
if (!battery) throw new Error("registered S09A readiness battery missing");
const scenario = battery.createScenario();
const rawWindows = "device:0123456789abcdef0123456789abcdef";
const rawIos = "device:fedcba9876543210fedcba9876543210";
const rawByLabel = { windows: rawWindows, ios: rawIos };
const publicByLabel = { windows: publicPhysicalDeviceId(rawWindows), ios: publicPhysicalDeviceId(rawIos) };
const sourceCommit = "2bf51ca15aec9c752e3ac7769fcf3ac237df99df";
const artifact = "90508d2ff89140ee6a1af2c4190ecb0e93b265a62f92b8c02d6b5523e75721f7";
const manifest = "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965";
const iosManifest = "1788bcaa4a9dd05d22ec03b0ba56bd3a72d4fa4541e2e5ec74c1a43253ce54a5";
const relayRoot = "D:\\bvp-s08f-vault-0f4c76d5c20b4aad80f69109c852c93b\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay";
const scratch = "C:\\temp\\0123456789abcdef0123456789abcdef";
const paths: LiveRunnerPaths = {
  relayRoot, physicalPluginRelayRoot: relayRoot,
  checkpointFile: scratch + "\\checkpoint.json",
  resultFile: scratch + "\\result.json",
  buildIdentityFile: scratch + "\\installed\\build-identity.json",
};
function attempt(): BridgeAttempt {
  return { schemaVersion: 1, battery: battery!.name, scenarioId: scenario.id,
    scenarioDigest: scenarioDefinitionDigest(scenario), sourceCommit, artifactSha256: artifact,
    bvpRunId: "bvp-s09a-dual-source", phxRunId: "12345678-1234-4234-8234-1234567890ab",
    deviceIds: publicByLabel, attemptIndex: 1, mode: "initial", exitCode: 1,
    resultJson: JSON.stringify({ battery: { name: battery!.name },
      result: { scenarioId: scenario.id, status: "failed", classification: "not-dispatched" } }),
  };
}
function sample(status: "completed" | "blocked" = "completed"): string {
  const both = status === "completed";
  const observations = [{ stepId: "observe-windows", captureAs: "windows-status",
    value: { kind: "idle-ready" } }, ...(both ? [{ stepId: "observe-ios",
      captureAs: "ios-status", value: { kind: "idle-ready" } }] : [])];
  const machine = { schemaVersion: 1, scenarioId: scenario.id, executionMode: "live",
    deviceIdentities: [rawWindows, rawIos].sort(), liveIdentity: { runId: "bvp-s09a-dual-source", sourceCommit },
    observations, verdict: { status } };
  return JSON.stringify({
    battery: { name: battery!.name },
    result: { scenarioId: scenario.id, status, classification: status === "blocked" ? "device-result-unavailable" : undefined,
      captures: { "windows-status": { kind: "idle-ready", internalMarker: "PRIVATE_WINDOW_CAPTURE" },
        ...(both ? { "ios-status": { kind: "idle-ready", internalMarker: "PRIVATE_IOS_CAPTURE" } } : {}) },
      evidence: { machine, machineJson: JSON.stringify(machine) } },
    installationObservation: { sourceCommit, artifactSha256: artifact, manifestSha256: manifest,
      devices: { [rawWindows]: { artifactSha256: artifact, manifestSha256: manifest },
        ...(both ? { [rawIos]: { artifactSha256: artifact, manifestSha256: iosManifest } } : {}) } },
  });
}

test("S09A dual-device physical route uses the existing Windows-installed relay and two correlated private IDs", () => {
  deepStrictEqual(scenario.steps.map(step => step.kind), ["observe", "assert", "observe", "assert"]);
  const args = buildLiveRunnerArguments(attempt(), paths, [], false, rawByLabel);
  strictEqual(args[args.indexOf("--relay-root") + 1], relayRoot);
  deepStrictEqual(JSON.parse(args[args.indexOf("--device-map-json") + 1]!), rawByLabel);
  strictEqual(args[args.indexOf("--result-timeout-ms") + 1], "240000");
});
test("wrong iOS digest, swapped routes, duplicate private identity and missing iOS binding are rejected", () => {
  for (const unsafe of [
    { windows: rawWindows, ios: "device:00000000000000000000000000000000" },
    { windows: rawIos, ios: rawWindows },
    { windows: rawWindows, ios: rawWindows },
    { windows: rawWindows },
    { windows: rawWindows, ios: rawIos, extra: rawIos },
  ]) throws(() => buildLiveRunnerArguments(attempt(), paths, [], false, unsafe as Readonly<Record<string, string>>),
    /privacy|mapping|identity|device|routing|scope/i);
  throws(() => buildLiveRunnerArguments(attempt(), paths), /privacy|mapping|identity|device|routing|scope/i);
});
test("S09A physical route remains confined to the existing disposable Windows relay and C temp", () => {
  const bad = [
    { ...paths, relayRoot: "D:\\private-vault\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay",
      physicalPluginRelayRoot: "D:\\private-vault\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay" },
    { ...paths, resultFile: "C:\\temp\\aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\\result.json" },
    { ...paths, buildIdentityFile: "D:\\private-vault\\build-identity.json" },
  ];
  for (const p of bad) throws(() => buildLiveRunnerArguments(attempt(), p, [], false, rawByLabel),
    /physical|relay|scratch|scope|path|root|privacy/i);
});
test("the dual-device exception does not enable S09B, initial sync, or another physical battery", () => {
  for (const name of ["s09a-ios-initial-sync", "s09b-bidirectional-sync", "s09b-clean-text-merge"]) {
    const def = getLiveBattery(name)!;
    const a = { ...attempt(), battery: name, scenarioId: def.createScenario().id,
      scenarioDigest: scenarioDefinitionDigest(def.createScenario()) };
    throws(() => buildLiveRunnerArguments(a, paths, [], false, rawByLabel),
      /physical|relay|scope|smoke|device|battery/i);
  }
});
test("dual readiness evidence contains ONLY hashed device identities and verified canonical observations", () => {
  const projected = projectPhysicalDualReadinessResultForEvidence(sample(), rawByLabel);
  for (const raw of Object.values(rawByLabel)) strictEqual(projected.includes(raw), false);
  strictEqual(projected.includes("PRIVATE_IOS_CAPTURE"), false);
  strictEqual(projected.includes("PRIVATE_WINDOW_CAPTURE"), false);
  const obj = JSON.parse(projected);
  deepStrictEqual(obj.result.captures, {});
  deepStrictEqual(obj.result.evidence.machine.deviceIdentities, Object.values(publicByLabel).sort());
  deepStrictEqual(Object.keys(obj.installationObservation.devices).sort(), Object.values(publicByLabel).sort());
  strictEqual(obj.result.evidence.machineJson, JSON.stringify(obj.result.evidence.machine));
  strictEqual(obj.result.status, "completed");
  strictEqual(obj.installationObservation.devices[publicByLabel.windows].manifestSha256, manifest);
  strictEqual(obj.installationObservation.devices[publicByLabel.ios].manifestSha256, iosManifest);
});
test("missing iOS response retains BLOCKED and does not manufacture its installation evidence", () => {
  const projected = JSON.parse(projectPhysicalDualReadinessResultForEvidence(sample("blocked"), rawByLabel));
  strictEqual(projected.result.status, "blocked");
  deepStrictEqual(Object.keys(projected.installationObservation.devices), [publicByLabel.windows]);
  deepStrictEqual(projected.result.evidence.machine.deviceIdentities, Object.values(publicByLabel).sort());
});
test("completed S09A dual readiness cannot omit physical iOS installation evidence", () => {
  const obj = JSON.parse(sample());
  delete obj.installationObservation.devices[rawIos];
  throws(() => projectPhysicalDualReadinessResultForEvidence(JSON.stringify(obj), rawByLabel),
    /physical|privacy|installation|identity|measurement|device/i);
});
test("dual readiness rejects forged capture, untrusted source evidence and stray private identities", () => {
  const variants: ((o: any) => void)[] = [
    o => { o.result.captures["ios-status"].kind = "paused"; },
    o => { o.result.captures["unregistered-capture"] = { kind: "idle-ready" }; },
    o => { o.result.evidence.machine.deviceIdentities = [rawWindows, "device:ffffffffffffffffffffffffffffffff"]; },
    o => { o.result.evidence.machineJson = "{\"unrelated\":true}"; },
    o => { o.result.reason = "raw-leak-" + rawIos; },
    o => { o.battery.name = "s09b-bidirectional-sync"; },
    o => { o.result.scenarioId = "not-the-registered-scenario"; },
    o => { o.installationObservation.devices["device:ffffffffffffffffffffffffffffffff"] = { artifactSha256: artifact, manifestSha256: manifest }; },
  ];
  for (const change of variants) {
    const obj = JSON.parse(sample()); change(obj);
    throws(() => projectPhysicalDualReadinessResultForEvidence(JSON.stringify(obj), rawByLabel),
      /privacy|identity|device|capture|source|battery|scenario|unapproved|mismatch/i);
  }
});

test("S09A dual physical operator has a distinct owner-approved PHX-CI-only entrypoint", () => {
  const bridge = readFileSync(resolve(process.cwd(), "test-platform/test/batteries/phxci-physical-bridge.ts"), "utf8");
  const operator = readFileSync(resolve(process.cwd(), "dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"), "utf8");
  strictEqual(bridge.includes("BVP_S09A_DUAL_OWNER_APPROVAL"), true);
  strictEqual(bridge.includes("BVP_IOS_VALIDATION_READY_CONFIRMED"), true);
  strictEqual(bridge.includes("--run-approved-s09a-dual-readiness"), true);
  for (const requirement of [
    "[switch]$RunS09ADualPhysicalReadiness",
    "BVP_S09A_DUAL_OWNER_APPROVAL",
    "BVP_IOS_VALIDATION_READY_CONFIRMED",
    "BVP_IOS_DEVICE_ID",
    "--run-approved-s09a-dual-readiness",
    "-FocusedTestCommand $dualPhysicalCommand",
    "-PublicationMode push",
    "Read-Host",
    "RunS09ADualPhysicalReadiness -and",
  ]) strictEqual(operator.includes(requirement), true, requirement);
  strictEqual((operator.match(/--run-approved-s09a-dual-readiness/g) ?? []).length, 1);
  strictEqual((operator.match(/--run-approved-windows-smoke/g) ?? []).length, 1);
  strictEqual(operator.includes("npm run test:bvp-root"), true);
  strictEqual(operator.includes("if ($RunS09ADualPhysicalReadiness)"), true);
  strictEqual(operator.includes("Remove-Item ('Env:' + $entry.Name)"), true);
});


test("S09A privacy projection binds each physical device to its exact pinned release manifest",()=>{
  const variants:((x:any)=>void)[]=[
    o=>{o.installationObservation.devices[rawIos].manifestSha256=manifest;},
    o=>{o.installationObservation.devices[rawIos].manifestSha256="f".repeat(64);},
    o=>{o.installationObservation.devices[rawWindows].manifestSha256=iosManifest;},
    o=>{o.installationObservation.devices[rawIos].artifactSha256="f".repeat(64);},
    o=>{o.installationObservation.sourceCommit="f".repeat(40);},
    o=>{o.installationObservation.manifestSha256=iosManifest;},
  ];
  for(const change of variants){
    const payload=JSON.parse(sample());change(payload);
    throws(()=>projectPhysicalDualReadinessResultForEvidence(JSON.stringify(payload),rawByLabel),
      /privacy|identity|artifact|manifest|source|installed|mismatch/i);
  }
});
test("S09A incomplete run preserves only genuinely measured approved device hash claims",()=>{
  const obj=JSON.parse(sample("blocked"));
  obj.installationObservation.devices[rawWindows].manifestSha256=iosManifest;
  throws(()=>projectPhysicalDualReadinessResultForEvidence(JSON.stringify(obj),rawByLabel),
    /privacy|manifest|installed|mismatch/i);
});


test("S09A operator accepts a Settings-screen bare 32-hex identity and forwards its canonical device: form only",()=>{
  const operator=readFileSync(resolve(process.cwd(),"dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"),"utf8");
  // The owner enters only what is visibly displayed in BRAIN Settings.
  // Normalize ONLY at the private operator boundary; never republish raw IDs.
  const read=operator.indexOf("$iosId = (Read-Host");
  const canonical=operator.indexOf("if ($iosId -cmatch '^[a-f0-9]{32}$') { $iosId = 'device:' + $iosId }",read);
  const guard=operator.indexOf("if ($iosId -cnotmatch '^device:[a-f0-9]{32}$')",read);
  const stored=operator.indexOf("$env:BVP_IOS_DEVICE_ID = $iosId",read);
  strictEqual(read>=0,true);
  strictEqual(canonical>read,true,"Settings-screen identity must be normalized");
  strictEqual(guard>canonical,true,"canonical identity must be checked after normalization");
  strictEqual(stored>guard,true,"only checked canonical identity may be routed privately");
  strictEqual(operator.includes("Write-Output $iosId"),false);
  strictEqual(operator.includes("Write-Host $iosId"),false);
  const sampleId="fedcba9876543210fedcba9876543210";
  const canonicalize=(entry:string)=>/^[a-f0-9]{32}$/.test(entry)?"device:"+entry:entry;
  for(const input of [sampleId,"device:"+sampleId]) {
    const result=canonicalize(input);
    strictEqual(result,"device:"+sampleId);
    strictEqual(publicPhysicalDeviceId(result),publicByLabel.ios);
  }
  for(const bad of ["", "device:",sampleId.slice(1),"device:"+sampleId+"0",
    "device:00112233445566778899aabbccddeefZ",
    "DEVICE:"+sampleId,"device:"+sampleId.toUpperCase(),"x"+sampleId,
  ]) {
    const normalized=canonicalize(bad);
    strictEqual(/^device:[a-f0-9]{32}$/.test(normalized),false);
  }
});


test("S09A operator binds a fresh source at each invocation and does not depend on an obsolete pinned evidence SHA",()=>{
  const operator=readFileSync(resolve(process.cwd(),"dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"),"utf8");
  strictEqual(operator.includes("[Parameter(Mandatory = $true)]"),false);
  strictEqual(operator.includes("if (-not $PSBoundParameters.ContainsKey('ExpectedSourceSha'))"),true);
  strictEqual(operator.includes("$ExpectedSourceSha = $local[0].Trim()"),true);
  strictEqual(operator.includes("if ($local[0].Trim() -cne $ExpectedSourceSha)"),true);
  strictEqual(operator.includes("$remote[0].Trim() -cne $ExpectedSourceSha"),true);
  strictEqual(operator.includes("Write-Output ('FROZEN_SOURCE_SHA=' + $ExpectedSourceSha)"),true);
  strictEqual((operator.match(/Write-Output \('PHX-CI_EXIT_CODE='/g)??[]).length,1);
  strictEqual((operator.match(/--run-approved-s09a-dual-readiness/g)??[]).length,1);
});
test("S09A iOS ID input is validated before expensive PHX-CI qualification and user consent remains after qualification",()=>{
  const operator=readFileSync(resolve(process.cwd(),"dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"),"utf8");
  const validated=operator.indexOf("if ($iosId -cnotmatch '^device:[a-f0-9]{32}$')");
  const firstPHX=operator.indexOf("& $phxFrontDoor");
  const approval=operator.indexOf("$confirmation = Read-Host $approvalPrompt");
  const dispatched=operator.lastIndexOf("& $phxFrontDoor");
  strictEqual(validated>0&&validated<firstPHX,true);
  strictEqual(approval>firstPHX,true);
  strictEqual(dispatched>approval,true);
  strictEqual(operator.includes("BVP_S09A_DUAL_OWNER_APPROVAL = 'YES'"),true);
  strictEqual(operator.includes("BVP_WINDOWS_SMOKE_SCRATCH = Join-Path 'C:\\temp'"),true);
});

test("current artifact registry preserves exact historical and current pair without cross-pair fallback", () => {
  const old = S09A_VALIDATION_ARTIFACTS, now = S09A_CURRENT_VALIDATION_ARTIFACTS;
  strictEqual(resolveS09AValidationArtifacts(old.sourceCommit, old.artifactSha256, old.windowsManifestSha256), old);
  strictEqual(resolveS09AValidationArtifacts(now.sourceCommit, now.artifactSha256, now.windowsManifestSha256), now);
  strictEqual(isCurrentS09AArtifact(old.sourceCommit, old.artifactSha256), false);
  strictEqual(isCurrentS09AArtifact(now.sourceCommit, now.artifactSha256), true);
  // The new pin is the measured INT01 pair, not a version-only claim.
  deepStrictEqual(now, {
    sourceCommit: "56df854f99a732b847dae7d12199abd2d761e293",
    artifactSha256: "fbe69025c28f1a4364bd37c5f2a010f437a0d96da0ba9d169677840244bb90ae",
    windowsManifestSha256: "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
    iosManifestSha256: "fedea626293ec1d096e81fedc9d85ad8a8a653e7cb3c0ae6867034988aba276b",
    iosReleaseTag: "0.1.20-bvp.5",
    windowsIdentitySha256: "d87a791b57e83982f1f27099207d608a7aa70144109b78a9473530157845b45e",
    iosIdentitySha256: "6bd31ca12bb7599d5ad3539b9ac727a9ced15dbab6a203025aca15e4660a44b1",
  });
  const supersededSource = "1182bedd252342a25e04dd3a699c31fe49a982a1";
  const supersededArtifact = "d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9";
  strictEqual(isCurrentS09AArtifact(supersededSource, supersededArtifact), false);
  strictEqual(resolveS09AValidationArtifacts(supersededSource, supersededArtifact, now.windowsManifestSha256), undefined);
  strictEqual(resolveS09AValidationArtifacts(supersededSource, now.artifactSha256, now.windowsManifestSha256), undefined);
  strictEqual(resolveS09AValidationArtifacts(now.sourceCommit, supersededArtifact, now.windowsManifestSha256), undefined);
  for (const [source, hash, win] of [
    [old.sourceCommit, now.artifactSha256, now.windowsManifestSha256],
    [now.sourceCommit, old.artifactSha256, old.windowsManifestSha256],
    [now.sourceCommit, now.artifactSha256, now.iosManifestSha256],
    ["f".repeat(40), now.artifactSha256, now.windowsManifestSha256],
    [now.sourceCommit, now.artifactSha256, undefined],
  ]) strictEqual(resolveS09AValidationArtifacts(source, hash, win), undefined);
});
function currentSample(status: "completed" | "blocked" = "completed"): any {
  const payload = JSON.parse(sample(status));
  const pin = S09A_CURRENT_VALIDATION_ARTIFACTS;
  const machine = payload.result.evidence.machine;
  machine.liveIdentity.sourceCommit = pin.sourceCommit;
  payload.result.evidence.machineJson = JSON.stringify(machine);
  const observed = payload.installationObservation;
  observed.sourceCommit = pin.sourceCommit;
  observed.artifactSha256 = pin.artifactSha256;
  observed.manifestSha256 = pin.windowsManifestSha256;
  observed.devices[rawWindows] = {artifactSha256:pin.artifactSha256,manifestSha256:pin.windowsManifestSha256};
  if(status === "completed") observed.devices[rawIos] = {artifactSha256:pin.artifactSha256,manifestSha256:pin.iosManifestSha256};
  return payload;
}
test("current dual evidence is projected with same-pair device proofs; blocked does not invent missing iOS", () => {
  const pin = S09A_CURRENT_VALIDATION_ARTIFACTS;
  for (const status of ["completed", "blocked"] as const) {
    const projected = projectPhysicalDualReadinessResultForEvidence(JSON.stringify(currentSample(status)), rawByLabel);
    strictEqual(projected.includes(rawWindows), false);
    strictEqual(projected.includes(rawIos), false);
    const obj = JSON.parse(projected);
    strictEqual(obj.installationObservation.sourceCommit, pin.sourceCommit);
    strictEqual(obj.result.status, status);
    strictEqual(obj.installationObservation.devices[publicByLabel.windows].manifestSha256, pin.windowsManifestSha256);
    strictEqual(obj.installationObservation.devices[publicByLabel.ios]?.manifestSha256, status === "completed" ? pin.iosManifestSha256 : undefined);
  }
});
test("current dual projection rejects historic iOS manifest, mixed source, missing or swapped proofs", () => {
  for (const mutate of [
    (p:any) => {p.installationObservation.devices[rawIos].manifestSha256 = iosManifest;},
    (p:any) => {p.installationObservation.devices[rawIos].manifestSha256 = "8ecbdff88f24c0f0ef45e1643060969440d61ba38d1b9a06d1fd1eddce02cef0";},
    (p:any) => {p.installationObservation.sourceCommit = "1182bedd252342a25e04dd3a699c31fe49a982a1";},
    (p:any) => {p.installationObservation.sourceCommit = sourceCommit;},
    (p:any) => {p.installationObservation.devices[rawWindows].artifactSha256 = artifact;},
    (p:any) => {delete p.installationObservation.devices[rawIos];},
    (p:any) => {p.installationObservation.devices[rawIos].manifestSha256 = manifest;},
    (p:any) => {p.result.evidence.machine.liveIdentity.sourceCommit = sourceCommit; p.result.evidence.machineJson=JSON.stringify(p.result.evidence.machine);},
  ]) {
    const p = currentSample(); mutate(p);
    throws(() => projectPhysicalDualReadinessResultForEvidence(JSON.stringify(p), rawByLabel), /privacy|mismatch|source|installed|identity/i);
  }
});
test("current controller descendant allowlist excludes product, device runtime, scenario, dependency and policy drift", () => {
  strictEqual(currentS09AControllerPathsAllowed([
    "test-platform/test/batteries/phxci-physical-bridge.ts",
    "test-platform/test/batteries/run-live-battery.ts",
    "test-platform/test/batteries/s09a-validation-artifacts.ts",
    "dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-ts-exports-part2-20261024.json",
    "dev/state/current-state.yaml",
    "dev/test-results/058c81d4-b119-443d-bdbd-8d71f6aef044/result.json",
    "dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/s09/s09-current-identity-binding-contract-2026-11-29.md",
  ]), true);
  for (const path of ["src/main.ts","test-platform/src/live-device/validation-entrypoint.ts",
    "test-platform/src/build-validation-artifact.ts","test-platform/scenarios/live/s09a-dual-device-readiness.ts",
    "package-lock.json","manifest.json","phx-ci.json","AGENTS.md",
    "test-platform/test/batteries/unrelated.ts","dev/authority/decision-register.yaml",
    "dev/test-results/058c81d4-b119-443d-bdbd-8d71f6aef044/../result.json"]) {
    strictEqual(currentS09AControllerPathsAllowed([path]), false, path);
  }
});


// INT03 uses the same preparation consumer with synthetic fixtures; the
// owner-selected PHX-CI run also reobserves and packages the original six bytes.
const int03Hash = (value: Buffer): string => createHash("sha256").update(value).digest("hex");
function int03Fixture(): {root:string;stage:string;pin: Parameters<typeof prepareS09AInstallationKit>[2]} {
  const root = mkdtempSync(resolve(process.cwd(), ".test-build", "int03-"));
  const stage = join(root, "stage");
  mkdirSync(stage);
  const main = Buffer.from("synthetic validation artifact");
  const sourceCommit = "a".repeat(40), iosReleaseTag = "0.1.20-bvp.5";
  const manifestDigests: string[] = [], identityDigests: string[] = [];
  for (const platform of ["windows", "ios"]) {
    const dir = join(stage, platform);
    mkdirSync(dir);
    const manifest = Buffer.from(JSON.stringify({id:"brain-google-drive-sync",
      version: platform === "windows" ? "0.1.19" : iosReleaseTag}));
    const identity = Buffer.from(JSON.stringify({schemaVersion:1,sourceCommit,
      artifactSize:main.length,artifactSha256:int03Hash(main),manifestSha256:int03Hash(manifest)}));
    writeFileSync(join(dir, "main.js"), main);
    writeFileSync(join(dir, "manifest.json"), manifest);
    writeFileSync(join(dir, "build-identity.json"), identity);
    manifestDigests.push(int03Hash(manifest)); identityDigests.push(int03Hash(identity));
  }
  return {root,stage,pin:{sourceCommit,iosReleaseTag,artifactSize:main.length,artifactSha256:int03Hash(main),
    windowsManifestSha256:manifestDigests[0]!,iosManifestSha256:manifestDigests[1]!,
    windowsIdentitySha256:identityDigests[0]!,iosIdentitySha256:identityDigests[1]!}};
}
test("INT03 exact paired transfer kit, all-three-file readback, repeat refusal and restored prior state", () => {
  const f=int03Fixture();
  try {
    const result=prepareS09AInstallationKit(f.stage,f.root,f.pin);
    const marker=JSON.parse(readFileSync(join(result.directory,"READY.json"),"utf8"));
    strictEqual(marker.installationAuthorized,false);
    strictEqual(marker.sourceCommit,f.pin.sourceCommit);
    for (const platform of ["windows","ios"]) {
      for (const file of ["main.js","manifest.json","build-identity.json"]) {
        const original=readFileSync(join(f.stage,platform,file));
        deepStrictEqual(readFileSync(join(result.directory,"transfer",platform,file)),original);
        strictEqual(marker[platform][file],int03Hash(original));
      }
      const target=join(result.directory,"rehearsal",platform+"-prior-install");
      strictEqual(readFileSync(join(target,"main.js"),"utf8"),"synthetic prior main "+platform);
      strictEqual(readFileSync(join(target,"manifest.json"),"utf8"),"synthetic prior manifest "+platform);
      strictEqual(existsSync(join(target,"build-identity.json")),platform==="ios");
      strictEqual(readFileSync(join(target,"data.json"),"utf8"),"synthetic settings / pairing / recovery");
      strictEqual(readFileSync(join(target,".bvp-relay","retained"),"utf8"),"synthetic pending relay state");
    }
    throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin),/int03-kit-already-exists/);
    deepStrictEqual(JSON.parse(readFileSync(join(result.directory,"READY.json"),"utf8")),marker);
  } finally {rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 rejects each missing or modified staged file before any kit mutation", () => {
  for (const platform of ["windows","ios"]) for (const file of ["main.js","manifest.json","build-identity.json"]) {
    for (const remove of [false,true]) {
      const f=int03Fixture();
      try {
        const path=join(f.stage,platform,file);
        if(remove) unlinkSync(path); else writeFileSync(path,"wrong bytes");
        throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin));
        strictEqual(existsSync(join(f.root,"int03-installation")),false);
      } finally {rmSync(f.root,{recursive:true,force:true});}
    }
  }
});
test("INT03 rejects wrong source, mixed platform and linked staged files", () => {
  const f=int03Fixture();
  try {
    throws(()=>prepareS09AInstallationKit(f.stage,f.root,{...f.pin,sourceCommit:"b".repeat(40)}),/int03-staged-identity-mismatch/);
    const win=join(f.stage,"windows","manifest.json");
    const ios=join(f.stage,"ios","manifest.json");
    const prior=readFileSync(win);
    writeFileSync(win,readFileSync(ios));
    throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin),/int03-staged-bytes-mismatch/);
    writeFileSync(win,prior);
    linkSync(win,join(f.root,"hardlink"));
    throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin),/int03-file-unsafe/);
    strictEqual(existsSync(join(f.root,"int03-installation")),false);
  } finally {rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 interrupted replacement restores original bytes and absent identity, leaves backup and no ready marker", () => {
  for (const fault of [1,2,3,4,5,6]) {
    const f=int03Fixture();
    try {
      throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin,fault),/int03-rehearsal-restored-after-failure/);
      const dir=join(f.root,"int03-installation");
      strictEqual(existsSync(join(dir,"READY.json")),false);
      const platform=fault<=3?"windows":"ios";
      const target=join(dir,"rehearsal",platform+"-prior-install");
      strictEqual(readFileSync(join(target,"main.js"),"utf8"),"synthetic prior main "+platform);
      strictEqual(readFileSync(join(target,"manifest.json"),"utf8"),"synthetic prior manifest "+platform);
      strictEqual(existsSync(join(target,"build-identity.json")),platform==="ios");
      if (platform==="ios") strictEqual(readFileSync(join(target,"build-identity.json"),"utf8"),"synthetic prior identity");
      strictEqual(readFileSync(join(target,"data.json"),"utf8"),"synthetic settings / pairing / recovery");
      strictEqual(readFileSync(join(target,".bvp-relay","retained"),"utf8"),"synthetic pending relay state");
      strictEqual(existsSync(join(dir,"rehearsal",platform+"-rollback","prior-files.json")),true);
      throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin),/int03-kit-already-exists/);
    } finally {rmSync(f.root,{recursive:true,force:true});}
  }
});
test("INT03 rejects overlapping workspace and retains existing directory on collision", () => {
  const f=int03Fixture();
  try {
    throws(()=>prepareS09AInstallationKit(f.stage,f.stage,f.pin),/int03-workspace-overlap/);
    const existing=join(f.root,"int03-installation");
    mkdirSync(existing);
    writeFileSync(join(existing,"sentinel"),"preserve");
    throws(()=>prepareS09AInstallationKit(f.stage,f.root,f.pin),/int03-kit-already-exists/);
    strictEqual(readFileSync(join(existing,"sentinel"),"utf8"),"preserve");
  } finally {rmSync(f.root,{recursive:true,force:true});}
});

test("INT03 focused stage explicitly requires original artifact preparation and excludes physical or staging modes", () => {
  const operator=readFileSync(resolve(process.cwd(),"dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"),"utf8");
  const wrapper=readFileSync(resolve(process.cwd(),"dev/scripts/Invoke-PHXCI-S09A-Deploy.ps1"),"utf8");
  strictEqual(operator.includes("npm run test:bvp-root && node .test-build/bvp/test-platform/test/batteries/phxci-physical-bridge.js --prepare-int03-installation-kit"),true);
  strictEqual(wrapper.includes("-PrepareInt03InstallationKit"),true);
  strictEqual(wrapper.includes("BVP_INT03_PREPARE_ROOT"),false);
  strictEqual(wrapper.includes("-RunS09ADualPhysicalReadiness"),false);
  strictEqual(wrapper.includes("-StageValidationArtifacts"),false);
  strictEqual(wrapper.includes("& $operator -ExpectedSourceSha"),true);
  strictEqual(wrapper.includes("$global:LASTEXITCODE = 1"),true);
  strictEqual(wrapper.includes("$code = $LASTEXITCODE"),true);
  const bridge=readFileSync(resolve(process.cwd(),"test-platform/test/batteries/phxci-physical-bridge.ts"),"utf8");
  strictEqual(bridge.indexOf("if (require.main === module)") > bridge.indexOf("const INT03_PLATFORMS"),true);
});
test("INT03 preparation refuses standalone or mixed bridge CLI requests", () => {
  const entry=resolve(process.cwd(),".test-build/bvp/test-platform/test/batteries/phxci-physical-bridge.js");
  const env={...process.env};
  delete env.PHX_VERIFICATION_CONTEXT_PATH_INTERNAL;
  for (const args of [["--prepare-int03-installation-kit"],["--prepare-int03-installation-kit","--run-approved-s09a-dual-readiness"]]) {
    const r=spawnSync(process.execPath,[entry,...args],{env,encoding:"utf8",timeout:10000,windowsHide:true});
    strictEqual(r.status,1);
    strictEqual(r.stderr.includes("BVP_PHXCI_BRIDGE_BLOCKED"),true);
    strictEqual(r.stdout.includes("BVP_INT03_PREPARATION="),false);
  }
});

function int03Existing(platform:"windows"|"ios",present:readonly string[]){
  const f=int03Fixture(),target=join(f.root,"existing"),backup=join(f.root,"backup");
  mkdirSync(target);
  const names=["main.js","manifest.json","build-identity.json"];
  const original=new Map<string,Buffer>();
  for(const name of present){
    const bytes=Buffer.from("arbitrary-"+name+"-"+randomUUID());
    original.set(name,bytes);writeFileSync(join(target,name),bytes);
  }
  writeFileSync(join(target,"data.json"),"arbitrary settings and pairing");
  mkdirSync(join(target,".bvp-relay"));
  writeFileSync(join(target,".bvp-relay","pending"),"arbitrary recovery");
  const binding=captureInt03DisposableBinding(f.root,target,platform);
  const request={binding,transfer:join(f.stage,platform),backup,operation:"install" as const,transactionId:randomUUID()};
  const restored=()=>{
    for(const name of names){
      if(original.has(name))deepStrictEqual(readFileSync(join(target,name)),original.get(name));
      else strictEqual(existsSync(join(target,name)),false);
    }
    strictEqual(readFileSync(join(target,"data.json"),"utf8"),"arbitrary settings and pairing");
    strictEqual(readFileSync(join(target,".bvp-relay","pending"),"utf8"),"arbitrary recovery");
  };
  return {...f,target,backup,request,restored};
}
test("INT03 reusable transaction restores arbitrary existing bytes and every prior presence shape on both platform labels",()=>{
  const names=["main.js","manifest.json","build-identity.json"];
  for(const platform of ["windows","ios"] as const)for(let mask=0;mask<8;mask++){
    const f=int03Existing(platform,names.filter((_,i)=>(mask&(1<<i))!==0));
    try{
      strictEqual(operateInt03Disposable(f.root,f.request,f.pin),"installed");
      for(const name of names)deepStrictEqual(readFileSync(join(f.target,name)),readFileSync(join(f.request.transfer,name)));
      strictEqual(operateInt03Disposable(f.root,f.request,f.pin),"already-exact");
      // Serialize and reload as an independent invocation; no prior bytes in memory.
      const reentry=JSON.parse(JSON.stringify({...f.request,operation:"rollback"})) as Parameters<typeof operateInt03Disposable>[1];
      strictEqual(operateInt03Disposable(f.root,reentry,f.pin),"rolled-back");f.restored();
      strictEqual(operateInt03Disposable(f.root,reentry,f.pin),"rolled-back");f.restored();
    }finally{rmSync(f.root,{recursive:true,force:true});}
  }
});
test("INT03 durable prior manifest reload recovers interrupted per-file replacement on arbitrary targets",()=>{
  for(const platform of ["windows","ios"] as const)for(const fault of [1,2,3]){
    const f=int03Existing(platform,["main.js","build-identity.json"]);
    try{
      throws(()=>operateInt03Disposable(f.root,f.request,f.pin,fault),/int03-injected-interruption/);
      strictEqual(existsSync(join(f.backup,"prior-files.json")),true);
      const request=JSON.parse(JSON.stringify({...f.request,operation:"rollback"})) as Parameters<typeof operateInt03Disposable>[1];
      strictEqual(operateInt03Disposable(f.root,request,f.pin),"rolled-back");f.restored();
    }finally{rmSync(f.root,{recursive:true,force:true});}
  }
});
test("INT03 reusable transaction rejects stale binding, wrong platform, stopped/start gate, overlap and retained lease",()=>{
  const f=int03Existing("windows",["main.js","manifest.json"]);
  try{
    const other=join(f.root,"other");mkdirSync(other);
    const before=readFileSync(join(f.target,"main.js"));
    for(const binding of [
      {...f.request.binding,target:other},
      {...f.request.binding,platform:"ios" as const},
      {...f.request.binding,stopped:false as unknown as true},
      {...f.request.binding,neverStartedSinceCapture:false as unknown as true}
    ])throws(()=>operateInt03Disposable(f.root,{...f.request,binding},f.pin));
    throws(()=>operateInt03Disposable(f.root,{...f.request,backup:join(f.target,"backup")},f.pin));
    writeFileSync(join(f.target,".brain-installation-lock"),"other-owner");
    throws(()=>operateInt03Disposable(f.root,f.request,f.pin));
    strictEqual(readFileSync(join(f.target,".brain-installation-lock"),"utf8"),"other-owner");
    unlinkSync(join(f.target,".brain-installation-lock"));
    deepStrictEqual(readFileSync(join(f.target,"main.js")),before);
    strictEqual(existsSync(f.backup),false);
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 persisted rollback rejects backup tamper, foreign target bytes and changed protected state without overwrite",()=>{
  for(const kind of ["backup","target","protected","manifest"]){
    const f=int03Existing("ios",["main.js","manifest.json"]);
    try{
      strictEqual(operateInt03Disposable(f.root,f.request,f.pin),"installed");
      if(kind==="backup")writeFileSync(join(f.backup,"main.js"),"tampered backup");
      if(kind==="target")writeFileSync(join(f.target,"main.js"),"unknown target");
      if(kind==="protected")writeFileSync(join(f.target,"data.json"),"changed settings");
      if(kind==="manifest")writeFileSync(join(f.backup,"prior-files.json"),"{}");
      const before=readFileSync(join(f.target,"main.js"));
      throws(()=>operateInt03Disposable(f.root,{...f.request,operation:"rollback"},f.pin));
      deepStrictEqual(readFileSync(join(f.target,"main.js")),before);
      strictEqual(existsSync(f.backup),true);
    }finally{rmSync(f.root,{recursive:true,force:true});}
  }
});
test("INT03 no-op exact target and same-main wrong companion repair are distinct operations",()=>{
  const f=int03Fixture(),target=join(f.root,"existing"),backup=join(f.root,"backup");
  try{
    mkdirSync(target);
    const transfer=join(f.stage,"ios");
    for(const name of ["main.js","manifest.json","build-identity.json"])writeFileSync(join(target,name),readFileSync(join(transfer,name)));
    const binding=captureInt03DisposableBinding(f.root,target,"ios");
    const request={binding,transfer,backup,transactionId:randomUUID(),operation:"install" as const};
    strictEqual(operateInt03Disposable(f.root,request,f.pin),"already-exact");
    strictEqual(existsSync(backup),false);
    for(const name of ["manifest.json","build-identity.json"]){
      writeFileSync(join(target,name),"wrong companion");
      const request2={...request,binding:captureInt03DisposableBinding(f.root,target,"ios"),backup:join(f.root,name+"-backup"),transactionId:randomUUID()};
      strictEqual(operateInt03Disposable(f.root,request2,f.pin),"installed");
      deepStrictEqual(readFileSync(join(target,name)),readFileSync(join(transfer,name)));
    }
  }finally{rmSync(f.root,{recursive:true,force:true});}
});

test("INT03 operator authorization binds exact request hash, accepted source and explicit feature grant",()=>{
  const hash="a".repeat(64),sha="b".repeat(40);
  const approved="\ns09_dec367_int03_2026_11_30:\n  installation_authorized: true\n  installation_operation_authorized: true\n  installation_operation_request_sha256: \""+hash+"\"\n  independent_review_verdict: \"PASS\"\n  installation_execution_accepted_source_sha: \""+sha+"\"\n";
  strictEqual(int03OperationAuthority(approved,hash),sha);
  strictEqual(int03OperationAuthority(approved.replace(/\n/g,"\r\n"),hash),sha);
  for(const text of [approved.replace("installation_authorized: true","installation_authorized: false"),
    approved.replace("installation_operation_authorized: true","installation_operation_authorized: false"),
    approved.replace('independent_review_verdict: "PASS"','independent_review_verdict: "CORRECTION_REQUIRED"'),
    approved+"\n  installation_authorized: true\n",approved+approved])
    throws(()=>int03OperationAuthority(text,hash),/int03-operation-not-authorized/);
  throws(()=>int03OperationAuthority(approved,"c".repeat(64)),/int03-operation-not-authorized/);
  throws(()=>int03OperationAuthority(readFileSync(resolve(process.cwd(),"dev/state/current-state.yaml"),"utf8"),hash),/int03-operation-not-authorized/);
});

function int03RequestFixture(f:ReturnType<typeof int03Existing>,platform:"windows"|"ios"){
  const control=join(f.root,"operation");mkdirSync(control);
  const r={schemaVersion:1,transactionId:randomUUID(),requestId:randomUUID(),deviceVaultSha256:"d".repeat(64),
    platform,target:f.target,transfer:f.request.transfer,stopped:true,neverStartedSinceCapture:true,operation:"capture"};
  const dispatch=(value:unknown,checkStopped?:()=>void)=>operateInt03DisposableRequest(f.root,value,f.pin,checkStopped);
  const capture=()=>dispatch(r);
  const next=(operation:string,extras:Record<string,unknown>={})=>({...r,requestId:randomUUID(),operation,
    captureSha256:int03Hash(readFileSync(join(control,"capture.json"))),...extras});
  return {control,r,dispatch,capture,next};
}
test("INT03 operator uses persisted capture for install rollback and consumes each request once",()=>{
  const f=int03Existing("windows",["main.js","manifest.json"]);
  try{
    const x=int03RequestFixture(f,"windows");
    strictEqual(x.capture(),"captured");
    throws(()=>x.capture());
    throws(()=>x.dispatch(x.next("install",{captureSha256:"f".repeat(64)})),/int03-capture-digest-mismatch/);
    throws(()=>x.dispatch(x.next("install",{deviceVaultSha256:"e".repeat(64)})),/int03-capture-binding-mismatch/);
    const install=x.next("install");
    strictEqual(x.dispatch(install),"installed");
    throws(()=>x.dispatch(install));
    strictEqual(x.dispatch(x.next("readback-installed")),"installed-readback-exact");
    strictEqual(x.dispatch(x.next("rollback")),"rolled-back");f.restored();
    strictEqual(x.dispatch(x.next("readback-prior")),"prior-readback-exact");
    throws(()=>x.dispatch(x.next("install")),/int03-transaction-already-rolled-back/);
    throws(()=>x.dispatch(x.next("seal-before-start")),/int03-transaction-already-rolled-back/);
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 iOS export readback binds distinct exports to each request and closes binary rollback before start",()=>{
  const f=int03Existing("ios",["main.js","manifest.json","build-identity.json"]);
  try{
    const x=int03RequestFixture(f,"ios");
    strictEqual(x.capture(),"captured");
    strictEqual(x.dispatch(x.next("install")),"installed");
    throws(()=>x.dispatch(x.next("readback-installed",{readbackId:randomUUID()})));
    const makeExport=(id:string,includeIdentity:boolean)=>{
      const readback=join(x.control,"ios-readback-"+id);
      mkdirSync(readback);mkdirSync(join(readback,".bvp-relay"));
      for(const n of ["main.js","manifest.json","build-identity.json","data.json"])
        if(n!=="build-identity.json"||includeIdentity)writeFileSync(join(readback,n),readFileSync(join(f.target,n)));
      writeFileSync(join(readback,".bvp-relay","pending"),readFileSync(join(f.target,".bvp-relay","pending")));
      return readback;
    };
    const broken=randomUUID();makeExport(broken,false);
    throws(()=>x.dispatch(x.next("readback-installed",{readbackId:broken})));
    const good=randomUUID();makeExport(good,true);
    strictEqual(x.dispatch(x.next("readback-installed",{readbackId:good})),"installed-readback-exact");
    throws(()=>x.dispatch(x.next("seal-before-start",{readbackId:good})));
    const fresh=randomUUID();makeExport(fresh,true);
    strictEqual(x.dispatch(x.next("seal-before-start",{readbackId:fresh})),"prestart-window-sealed");
    throws(()=>x.dispatch(x.next("rollback",{readbackId:randomUUID()})),/int03-prestart-window-closed/);
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 request stop gate and control lease prevent target effects and preserve failed operation evidence",()=>{
  const f=int03Existing("windows",["main.js","manifest.json"]);
  try{
    const x=int03RequestFixture(f,"windows");
    strictEqual(x.capture(),"captured");
    const stop=()=>{throw new Error("runtime-running");};
    throws(()=>x.dispatch(x.next("install"),stop),/runtime-running/);f.restored();
    strictEqual(existsSync(join(x.control,"prior")),false);
    const lock=join(x.control,"operation.lock");
    writeFileSync(lock,"other-owner");
    throws(()=>x.dispatch(x.next("install")));f.restored();
    strictEqual(readFileSync(lock,"utf8"),"other-owner");
    unlinkSync(lock);
    strictEqual(x.dispatch(x.next("install")),"installed");
    throws(()=>x.dispatch(x.next("rollback"),stop),/runtime-running/);
    strictEqual(x.dispatch(x.next("rollback")),"rolled-back");f.restored();
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 exact preexisting target can roll back as a no-op without invented prior files",()=>{
  const f=int03Fixture(),target=join(f.root,"existing");
  try{
    mkdirSync(target);
    const transfer=join(f.stage,"windows");
    for(const name of ["main.js","manifest.json","build-identity.json"])writeFileSync(join(target,name),readFileSync(join(transfer,name)));
    const request={binding:captureInt03DisposableBinding(f.root,target,"windows"),transfer,backup:join(f.root,"backup"),
      operation:"install" as const,transactionId:randomUUID()};
    strictEqual(operateInt03Disposable(f.root,request,f.pin),"already-exact");
    strictEqual(operateInt03Disposable(f.root,{...request,operation:"rollback"},f.pin),"rolled-back");
    strictEqual(existsSync(request.backup),false);
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 operational CLI is blocked outside PHX-CI even with owner confirmation",()=>{
  const entry=resolve(process.cwd(),".test-build/bvp/test-platform/test/batteries/phxci-physical-bridge.js");
  const env={...process.env,BVP_INSTALLATION_OWNER_CONFIRMATION:"YES"};
  delete env.PHX_VERIFICATION_CONTEXT_PATH_INTERNAL;
  const r=spawnSync(process.execPath,[entry,"--operate-approved-installation"],{env,encoding:"utf8",timeout:10000,windowsHide:true});
  strictEqual(r.status,1);strictEqual(r.stdout.includes("BVP_INSTALLATION_OPERATION="),false);
});

test("INT03 private request filename accepts GUID digits and binds exact operation and transaction",()=>{
  const f=int03Existing("windows",["main.js"]);
  try{
    const x=int03RequestFixture(f,"windows"),root=join(f.root,"private");
    const workspace=join(root,x.r.transactionId);
    const path=join(workspace,"request-capture-"+x.r.requestId+".json");
    strictEqual(int03PrivateRequestWorkspace(root,path),workspace);
    strictEqual(int03PrivateRequestWorkspace(root,path,x.r),workspace);
    throws(()=>int03PrivateRequestWorkspace(root,join(workspace,"request-capture.json")));
    throws(()=>int03PrivateRequestWorkspace(root,join(workspace,"request-wrong-"+x.r.requestId+".json")));
    throws(()=>int03PrivateRequestWorkspace(root,join(workspace,"request-install-"+x.r.requestId+".json"),x.r));
    throws(()=>int03PrivateRequestWorkspace(root,join(root,randomUUID(),"request-capture-"+x.r.requestId+".json"),x.r));
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
test("INT03 iOS rollback requires fresh export with known partial bytes and readback does not repair",()=>{
  const f=int03Existing("ios",["main.js","manifest.json"]);
  try{
    const x=int03RequestFixture(f,"ios");x.capture();
    strictEqual(x.dispatch(x.next("install")),"installed");
    const makeExport=()=>{
      const id=randomUUID(),dir=join(x.control,"ios-readback-"+id);
      mkdirSync(dir);mkdirSync(join(dir,".bvp-relay"));
      for(const n of ["main.js","manifest.json","build-identity.json","data.json"])
        if(existsSync(join(f.target,n)))writeFileSync(join(dir,n),readFileSync(join(f.target,n)));
      writeFileSync(join(dir,".bvp-relay","pending"),readFileSync(join(f.target,".bvp-relay","pending")));
      return {id,dir};
    };
    const bad=makeExport();writeFileSync(join(bad.dir,"main.js"),"foreign device bytes");
    throws(()=>x.dispatch(x.next("rollback",{readbackId:bad.id})),/int03-ios-ambiguous-device-export/);
    const good=makeExport();unlinkSync(join(good.dir,"build-identity.json"));
    strictEqual(x.dispatch(x.next("rollback",{readbackId:good.id})),"rolled-back");f.restored();
    const prior=makeExport();
    strictEqual(x.dispatch(x.next("readback-prior",{readbackId:prior.id})),"prior-readback-exact");
  }finally{rmSync(f.root,{recursive:true,force:true});}
});
