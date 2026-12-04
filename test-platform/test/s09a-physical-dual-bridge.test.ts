/**
 * S09A PHX-CI test-first physical bridge contract.
 * Deliberately no real devices, Drive operations, or physical dispatch.
 * Covers the approved observation-only dual-device readiness battery.
 */
import { deepStrictEqual, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getLiveBattery } from "./batteries/battery-registry";
import { scenarioDefinitionDigest } from "../src/scenario/scenario-checkpoint";
import { S09A_CURRENT_VALIDATION_ARTIFACTS, S09A_VALIDATION_ARTIFACTS, resolveS09AValidationArtifacts, currentS09AControllerPathsAllowed, isCurrentS09AArtifact } from "./batteries/s09a-validation-artifacts";
import {
  buildLiveRunnerArguments, publicPhysicalDeviceId,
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
  // .6 deliberately shares manifest bytes between the two validation platforms.
  strictEqual(now.iosManifestSha256, now.windowsManifestSha256);
  for (const [source, hash, win] of [
    [old.sourceCommit, now.artifactSha256, now.windowsManifestSha256],
    [now.sourceCommit, old.artifactSha256, old.windowsManifestSha256],
    [now.sourceCommit, now.artifactSha256, old.windowsManifestSha256],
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

const bvp3Relay = "D:\\~TESTING\\bvp-3\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay";

test("S09A .6 pair is exact-source and same-manifest on Windows and iOS; prior pairs remain immutable", () => {
  const current = S09A_CURRENT_VALIDATION_ARTIFACTS;
  const prior = resolveS09AValidationArtifacts(
    "1182bedd252342a25e04dd3a699c31fe49a982a1",
    "d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9",
    "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
  );
  strictEqual(current.sourceCommit, "177b4ab42e3ed730efad902997456aa0aa62387c");
  strictEqual(current.artifactSha256, "dbe2468a204a587853eeee7fe6a967d822ed5997a18e925ef04054edab71ddfe");
  strictEqual(current.windowsManifestSha256, "f6c02466d55b47e2cfb55c5efc9fee5d4ca32d5626048f5e22dfe45fbb2b2fef");
  strictEqual(current.iosManifestSha256, current.windowsManifestSha256);
  strictEqual(current.windowsIdentitySha256, "c4a88d333c5b28ed168182c53cf1dbf521b7f6c9c8c1e415670826230408d48d");
  strictEqual(current.iosIdentitySha256, current.windowsIdentitySha256);
  strictEqual(current.iosReleaseTag, "0.1.20-bvp.6");
  strictEqual(prior?.sourceCommit, "1182bedd252342a25e04dd3a699c31fe49a982a1");
  strictEqual(prior?.iosReleaseTag, "0.1.20-bvp.4");
  strictEqual(resolveS09AValidationArtifacts(prior!.sourceCommit, prior!.artifactSha256, prior!.windowsManifestSha256), prior);
  strictEqual(resolveS09AValidationArtifacts(current.sourceCommit, current.artifactSha256, current.windowsManifestSha256), current);
  strictEqual(isCurrentS09AArtifact(prior!.sourceCommit, prior!.artifactSha256), false);
  strictEqual(isCurrentS09AArtifact(current.sourceCommit, current.artifactSha256), true);
  strictEqual(resolveS09AValidationArtifacts(prior!.sourceCommit, current.artifactSha256, current.windowsManifestSha256), undefined);
  strictEqual(resolveS09AValidationArtifacts(current.sourceCommit, prior!.artifactSha256, prior!.windowsManifestSha256), undefined);
  strictEqual(resolveS09AValidationArtifacts(current.sourceCommit, current.artifactSha256, prior!.windowsManifestSha256), undefined);
});

test("S09A .6 dual observations use only the exact BVP-3 relay, preserving historical relay confinement", () => {
  const current = S09A_CURRENT_VALIDATION_ARTIFACTS;
  const currentAttempt = { ...attempt(), sourceCommit: current.sourceCommit, artifactSha256: current.artifactSha256 };
  const bvp3 = { ...paths, relayRoot: bvp3Relay, physicalPluginRelayRoot: bvp3Relay };
  const args = buildLiveRunnerArguments(currentAttempt, bvp3, [], false, rawByLabel);
  strictEqual(args[args.indexOf("--relay-root") + 1], bvp3Relay);
  throws(() => buildLiveRunnerArguments(currentAttempt, paths, [], false, rawByLabel), /physical|relay|scope|path|root/i);
  throws(() => buildLiveRunnerArguments(attempt(), bvp3, [], false, rawByLabel), /physical|relay|scope|path|root/i);
  throws(() => buildLiveRunnerArguments(currentAttempt, { ...bvp3,
    relayRoot: "D:\\~TESTING\\other\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay",
    physicalPluginRelayRoot: "D:\\~TESTING\\other\\.obsidian\\plugins\\brain-google-drive-sync\\.bvp-relay",
  }, [], false, rawByLabel), /physical|relay|scope|path|root/i);
});

test("S09A .6 uses the bounded correction branch; historical physical mode is unchanged and consent is still required", () => {
  const operator = readFileSync(resolve(process.cwd(), "dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"), "utf8");
  const bridge = readFileSync(resolve(process.cwd(), "test-platform/test/batteries/phxci-physical-bridge.ts"), "utf8");
  strictEqual(operator.includes("'fix/ws07-s09a-bvp6-binding-20261203'"), true);
  strictEqual(operator.includes("'fix/s09-bvp-live-controller-20261022'"), true);
  strictEqual(operator.includes("if ($RunS09ADualPhysicalReadiness)"), true);
  strictEqual(operator.includes("$confirmation = Read-Host $approvalPrompt"), true);
  strictEqual(operator.includes("if ($confirmation -cne 'YES')"), true);
  strictEqual(operator.includes("BVP_S09A_DUAL_OWNER_APPROVAL"), true);
  strictEqual(bridge.includes("--run-approved-s09a-dual-readiness"), true);
  strictEqual(bridge.includes("physical-approval-or-existing-mailbox-unconfirmed"), true);
});
