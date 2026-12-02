import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { deepEqual, equal, match, notEqual, ok, rejects } from "node:assert/strict";
import { test } from "node:test";
import { Script } from "node:vm";

import {
  buildValidationArtifact,
  type ValidationArtifactBuildResult,
} from "../src/live-device/build-validation-artifact";
import {
  BVP_MAILBOX_RUNTIME_GLOBAL,
  BVP_TEST_PLATFORM_NONSHIPPING_SENTINEL,
  BVP_VALIDATION_BUILD_GLOBAL,
} from "../src/live-device/validation-entrypoint";
import { bvpDiagnostic } from "../src/diagnostic-contract";

const repositoryRoot = resolve(process.cwd());

function sha256(content: Uint8Array): string {
  return createHash("sha256").update(content).digest("hex");
}

function runNodeScript(relativePath: string): string {
  const result = spawnSync(process.execPath, [relativePath], {
    cwd: repositoryRoot,
    encoding: "utf8",
  });
  equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
  return `${result.stdout ?? ""}${result.stderr ?? ""}`;
}

function readIdentity(result: ValidationArtifactBuildResult): any {
  return JSON.parse(readFileSync(result.identityPath, "utf8"));
}

function evaluateValidationArtifact(result: ValidationArtifactBuildResult): any {
  const source = readFileSync(result.artifactPath, "utf8");
  const requested: string[] = [];
  function Placeholder() {}
  const obsidianStub = new Proxy(
    {
      Platform: { isDesktopApp: false, isMobile: true },
      Plugin: class {},
      PluginSettingTab: class {},
      Modal: class {},
      Notice: class {},
      requestUrl: async () => ({ status: 200, json: {}, text: "", headers: {} }),
    },
    { get: (target, property) => (property in target ? target[property as keyof typeof target] : Placeholder) },
  );
  const moduleBox: { exports: any } = { exports: {} };
  const context: any = {
    module: moduleBox,
    exports: moduleBox.exports,
    require(specifier: string) {
      requested.push(specifier);
      if (specifier === "obsidian") return obsidianStub;
      throw new Error(`unexpected eager validation-artifact external: ${specifier}`);
    },
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    TextEncoder,
    TextDecoder,
    URL,
    URLSearchParams,
    AbortController,
    crypto: globalThis.crypto,
  };
  context.globalThis = context;
  new Script(source, { filename: result.artifactPath }).runInNewContext(context);
  ok(requested.length > 0);
  equal(requested.every(specifier => specifier === "obsidian"), true);
  equal(typeof moduleBox.exports.default, "function");
  return { context, exports: moduleBox.exports };
}


async function exerciseInstalledAgent(result: ValidationArtifactBuildResult, desktop: boolean): Promise<void> {
  const source=readFileSync(result.artifactPath,"utf8"), values=new Map<string,string>(), dirs=new Set<string>(), storage=new Map<string,string>();
  const root=".obsidian/plugins/brain-google-drive-sync/.bvp-relay",runId=desktop?"run-desktop":"run-mobile",deviceId=desktop?"device-desktop":"device-mobile";
  dirs.add(".obsidian");dirs.add(".obsidian/plugins");dirs.add(".obsidian/plugins/brain-google-drive-sync");dirs.add(root);
  let fixtureWrites=0,productionCalls=0,replacementCalls=0,listCalls=0,intervalCallback:(()=>void)|undefined;
  const adapter:any={
    async exists(p:string){return dirs.has(p)||values.has(p);},async mkdir(p:string){dirs.add(p);},async read(p:string){const v=values.get(p);if(v===undefined)throw new Error("missing");return v;},
    async write(p:string,v:string){values.set(p,v);if(p.includes("BVP-VALIDATION/"))fixtureWrites++;},async readBinary(p:string){return new TextEncoder().encode(values.get(p)??"").buffer;},
    async writeBinary(p:string,v:ArrayBuffer){values.set(p,new TextDecoder().decode(v));if(p.includes("BVP-VALIDATION/"))fixtureWrites++;},async remove(p:string){values.delete(p);},
    async stat(p:string){const v=values.get(p);return v===undefined?null:{type:"file",size:new TextEncoder().encode(v).byteLength};},
    async list(){listCalls++;await Promise.resolve();return{files:[],folders:[]};},async rename(a:string,b:string){const v=values.get(a);if(v!==undefined){values.set(b,v);values.delete(a);}}
  };
  const localStorage={getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>void storage.set(k,v),removeItem:(k:string)=>void storage.delete(k),clear:()=>storage.clear(),key:(i:number)=>[...storage.keys()][i]??null,get length(){return storage.size;}};
  class PluginStub{app:any;manifest:any;constructor(app:any,manifest:any){this.app=app;this.manifest=manifest;}}
  function Placeholder(){}
  const obsidianStub=new Proxy({Platform:{isDesktopApp:desktop,isMobile:!desktop,isMobileApp:!desktop},Plugin:PluginStub,PluginSettingTab:class{},Modal:class{},Notice:class{},requestUrl:async()=>({status:200,json:{},text:"",headers:{}})},{get:(target,property)=>(property in target?target[property as keyof typeof target]:Placeholder)});
  const box:{exports:any}={exports:{}},context:any={module:box,exports:box.exports,require:(specifier:string)=>specifier==="obsidian"?obsidianStub:(()=>{throw new Error("unexpected external "+specifier)})(),console,TextEncoder,TextDecoder,URL,URLSearchParams,AbortController,crypto:globalThis.crypto,localStorage,setTimeout,clearTimeout,setInterval:(callback:()=>void)=>{intervalCallback=callback;return 1;},clearInterval:()=>undefined};context.globalThis=context;context.window=context;
  new Script(source,{filename:result.artifactPath}).runInNewContext(context);
  const PluginClass=box.exports.default,base=Object.getPrototypeOf(PluginClass.prototype),app={vault:{configDir:".obsidian",adapter},secretStorage:{getSecret(){return undefined;},setSecret(){},deleteSecret(){}}},manifest={id:"brain-google-drive-sync"};
  const production={async previewManual(){return undefined;},async previewVerifyReconcile(){return undefined;},async executePlan(){return{status:"accepted"};},async pause(){productionCalls++;return{status:"accepted"};},async resume(){return{status:"accepted"};},async cancelActiveSync(){return{status:"accepted"};},currentStatus(){return{kind:"idle-ready"};},latestProductionRunReceipt(){return undefined;}};
  base.onload=async function(){};base.onunload=async function(){};base.loadData=async function(){return{settings:{oauthClientId:"client",oauthRedirectUri:"https://example.invalid/callback",deviceIdentity:deviceId,vaultIdentity:"",remoteRootId:"",firstSyncCompleted:false}}};base.productionVerificationControl=function(){return production};
  const fixture={runId,deviceId,sequence:1,commandId:"cmd-1",kind:"fixture-put",path:"artifact.md",content:{type:"text",text:"hello"}},control={runId,deviceId,sequence:2,commandId:"cmd-2",kind:"production-control",action:"pause"};
  const plugin=new PluginClass(app,manifest);await plugin.onload();const runtime:any=context[BVP_MAILBOX_RUNTIME_GLOBAL];ok(runtime);equal(runtime.deviceId,deviceId);ok(intervalCallback);
  if(desktop){
    ok(runtime.relay,"desktop build retains read-only relay for existing BVP commands and inbox");
    await rejects(()=>runtime.relay.admitDiagnostic(runId,deviceId,{}),
      /relay-controller-exclusive-unavailable/,
      "compiled desktop plugin must not become an independent ACTIVE controller");
  }else equal(runtime.relay,undefined,"mobile bundle has no Windows controller");intervalCallback!();intervalCallback!();await new Promise(resolve=>setTimeout(resolve,0));equal(listCalls,desktop?2:0);runtime.mailbox.activeRun=async()=>runId;runtime.mailbox.resultFor=async()=>undefined;
  // DEC-352: inspect the scheduled poll first; its startup error may already be journaled.
  const preJournal=await runtime.journal.snapshot();
  const beforeOccurrences=preJournal.entries.reduce((sum:number,e:any)=>sum+e.occurrences,0);
  runtime.mailbox.activeRun=async()=>{throw new Error("unexpected internal connection detail");};
  await runtime.pollAndReportOnce();
  const journaled=await runtime.journal.snapshot();
  equal(journaled.entries.reduce((sum:number,e:any)=>sum+e.occurrences,0),beforeOccurrences+1);
  equal(journaled.entries[journaled.entries.length-1]?.diagnostic.classification,"bvp-unexpected-runtime-failure");
  equal(JSON.stringify(journaled).includes("connection detail"),false);
  runtime.mailbox.activeRun=async()=>undefined;
  await runtime.pollAndReportOnce();
  equal((await runtime.journal.snapshot()).entries.some((e:any)=>e.diagnostic.classification==="bvp-runtime-poll-recovered"),true);
  runtime.mailbox.activeRun=async()=>runId;
  // Missing durable sequence storage must return a typed preflight diagnosis,
  // not an unstructured unavailable result or a claimed device dispatch.
  delete context.localStorage;
  const storageFailure=await runtime.pollDeviceOnce();
  equal(storageFailure.status,"unavailable");
  equal(storageFailure.classification,undefined);
  equal(storageFailure.reason,"device-sequence-storage-unavailable");
  equal(storageFailure.diagnostic?.classification,"device-sequence-storage-unavailable");
  equal(storageFailure.diagnostic?.phase,"sequence-storage-preflight");
  equal(storageFailure.diagnostic?.firstUnconfirmedBoundary,"durable-sequence-storage");
  equal(storageFailure.diagnostic?.effect,"none-confirmed");
  context.localStorage=localStorage;
  let current:any=fixture,last:any,published=0;runtime.mailbox.commands=async()=>[current];runtime.mailbox.publishResult=async(value:any)=>{last=value;published++;};await Promise.all([runtime.pollDeviceOnce(),runtime.pollDeviceOnce()]);equal(runtime.currentRunId(),runId);equal(last.classification,"fixture-verified");equal(last.validationBuild.sourceCommit,result.sourceCommit);equal(fixtureWrites,1);equal(published,1);
  current=control;await runtime.pollDeviceOnce();equal(last.classification,"production-control-accepted");equal(productionCalls,1);
  // The production controller can be replaced after initial mailbox installation.
  // The next real mailbox command must reach the current controller, not the stale one.
  const replacement={...production,async pause(){replacementCalls++;return{status:"accepted"};}};
  base.productionVerificationControl=function(){return replacement};
  const swappedControl={...control,sequence:3,commandId:"cmd-3"};
  current=swappedControl;await runtime.pollDeviceOnce();equal(last.classification,"production-control-accepted");equal(replacementCalls,1);equal(productionCalls,1);
  // DEC352-F03: sustained remote outage cannot trigger a new diagnostic create every 1s.
  let clock=Date.now()+60_000;context.Date=class extends Date {static now(){return clock;}};
  let publicationAttempts=0, reservations=0;
  runtime.mailbox.activeRun=async()=>runId;
  runtime.mailbox.commands=async()=>[];
  if(runtime.relay)runtime.relay.pumpOnce=async()=>({status:"ok",published:0,completed:0});
  runtime.mailbox.reserveDiagnosticId=async()=>{reservations++;return "bounded-reservation-1";};
  runtime.mailbox.publishDiagnostic=async()=>{publicationAttempts++;throw new Error("remote response unavailable");};
  const pollError=bvpDiagnostic({classification:"mailbox-drive-provider-unavailable",component:"drive-mailbox",phase:"command-fetch",
    lastConfirmedBoundary:"device-poll-started",firstUnconfirmedBoundary:"drive-command-list",effect:"unknown",recommendedAction:"reconcile-device-state"});
  await runtime.journal.record(pollError,{runId,deviceId});
  await runtime.pollAndReportOnce();
  equal(publicationAttempts,1);equal(reservations,1);
  for(let i=0;i<20;i++)await runtime.pollAndReportOnce();
  equal(publicationAttempts,1);
  clock+=30_001;await runtime.pollAndReportOnce();
  equal(publicationAttempts,2);equal(reservations,1);
  const delayed=await runtime.journal.snapshot();
  equal(delayed.entries.some((e:any)=>e.origin?.runId===runId&&e.deliveredCount===0),true);
  equal(delayed.entries.filter((e:any)=>e.origin?.runId===runId&&e.diagnostic.classification==="bvp-runtime-poll-recovered").length<=1,true);
  context.Date=Date;
  await plugin.onunload();
  const restarted=new PluginClass(app,manifest);await restarted.onload();const after:any=context[BVP_MAILBOX_RUNTIME_GLOBAL];after.mailbox.activeRun=async()=>runId;after.mailbox.resultFor=async()=>undefined;let replay:any;after.mailbox.commands=async()=>[swappedControl];after.mailbox.publishResult=async(value:any)=>{replay=value};await after.pollDeviceOnce();equal(replay.replayed,true);equal(productionCalls,1);equal(replacementCalls,1);equal(fixtureWrites,1);await restarted.onunload();
}

test("S08B validation artifact is separate, production-faithful, traceable, and disposable", async () => {
  runNodeScript("scripts/build.mjs");
  runNodeScript("scripts/verify-build.mjs");

  const productionPath = resolve(repositoryRoot, "main.js");
  const productionBytes = readFileSync(productionPath);
  const productionText = productionBytes.toString("utf8");
  const productionHash = sha256(productionBytes);
  match(productionHash, /^[0-9a-f]{64}$/);
  ok(productionBytes.length > 0);
  equal(productionText.includes(BVP_TEST_PLATFORM_NONSHIPPING_SENTINEL), false);
  equal(productionText.includes(BVP_MAILBOX_RUNTIME_GLOBAL), false);
  equal(productionText.includes("BRAIN BVP Mailbox"), false);

  const first = await buildValidationArtifact(repositoryRoot);
  ok(existsSync(first.artifactPath));
  ok(existsSync(first.manifestPath));
  ok(existsSync(first.identityPath));
  match(first.sourceCommit, /^[0-9a-f]{40}$/);
  notEqual(first.artifactSha256, productionHash);
  const validationText = readFileSync(first.artifactPath, "utf8");
  equal(validationText.includes(BVP_TEST_PLATFORM_NONSHIPPING_SENTINEL), true);
  equal(validationText.includes(BVP_MAILBOX_RUNTIME_GLOBAL), true);
  equal(validationText.includes("BRAIN BVP Mailbox"), true);
  // Production desktop sources already use Node filesystem APIs behind the
  // established desktop boundary. Test the NEW device-specific inputs rather
  // than rejecting those pre-existing, shipping desktop modules by string match.
  for(const input of first.testPlatformInputs){
    const source=readFileSync(resolve(repositoryRoot,input),"utf8");
    equal(/(?:node:fs|node:path|node:child_process|node:http)/.test(source),false,
      "browser-safe validation input cannot import Node capabilities: "+input);
  }
  equal(validationText.includes("controller-owner.lock"),false,
    "generated device artifact must not include the Windows controller process lock");
  equal(validationText.includes("windowsDiagnosticExclusiveLock"),false,"device artifact cannot acquire Windows controller authority");
  equal(readFileSync(first.manifestPath, "utf8"), readFileSync(resolve(repositoryRoot, "manifest.json"), "utf8"));
  deepEqual(first.testPlatformInputs, [
    "test-platform/src/bvp-runtime-error-journal.ts",
    "test-platform/src/diagnostic-contract.ts",
    "test-platform/src/live-device/device-command-agent.ts",
    "test-platform/src/live-device/diagnostic-contract.ts",
    "test-platform/src/live-device/drive-mailbox.ts",
    "test-platform/src/live-device/validation-entrypoint.ts",
  ]);

  const identity = readIdentity(first);
  equal(identity.sourceCommit, first.sourceCommit);
  equal(identity.artifactSha256, first.artifactSha256);
  equal(identity.artifactSize, first.artifactSize);
  equal(identity.productionEntrypoint, "src/main.ts");
  equal(identity.validationEntrypoint, "test-platform/src/live-device/validation-entrypoint.ts");
  deepEqual(identity.testPlatformInputs, first.testPlatformInputs);

  const evaluated = evaluateValidationArtifact(first);
  const runtimeIdentity = evaluated.context[BVP_VALIDATION_BUILD_GLOBAL];
  ok(runtimeIdentity);
  equal(runtimeIdentity.schemaVersion, 1);
  equal(runtimeIdentity.sourceCommit, first.sourceCommit);
  equal(runtimeIdentity.sentinel, BVP_TEST_PLATFORM_NONSHIPPING_SENTINEL);
  equal(evaluated.context[BVP_MAILBOX_RUNTIME_GLOBAL], undefined);
  ok(evaluated.exports);
  await exerciseInstalledAgent(first,false);
  await exerciseInstalledAgent(first,true);

  rmSync(first.outputDirectory, { recursive: true, force: true });
  equal(existsSync(first.outputDirectory), false);
  runNodeScript("scripts/verify-build.mjs");
  equal(sha256(readFileSync(productionPath)), productionHash);

  const second = await buildValidationArtifact(repositoryRoot);
  equal(second.sourceCommit, first.sourceCommit);
  equal(second.artifactSha256, first.artifactSha256);
  equal(second.manifestSha256, first.manifestSha256);
  deepEqual(second.testPlatformInputs, first.testPlatformInputs);
  // DEC-352 prerelease packaging must not alter tracked shipping manifest.
  const previousVersion=process.env.BVP_VALIDATION_PRERELEASE_VERSION;
  try{
    process.env.BVP_VALIDATION_PRERELEASE_VERSION="0.1.20-bvp.2";
    const candidate=await buildValidationArtifact(repositoryRoot);
    equal(JSON.parse(readFileSync(candidate.manifestPath,"utf8")).version,"0.1.20-bvp.2");
    equal(candidate.manifestSha256,sha256(readFileSync(candidate.manifestPath)));
    equal(candidate.sourceCommit,first.sourceCommit);
    equal(JSON.parse(readFileSync(resolve(repositoryRoot,"manifest.json"),"utf8")).version,"0.1.19");
  }finally{
    if(previousVersion===undefined)delete process.env.BVP_VALIDATION_PRERELEASE_VERSION;
    else process.env.BVP_VALIDATION_PRERELEASE_VERSION=previousVersion;
  }
});

/** PHX-CI-owned artifact staging test; never installs or dispatches anything. */
async function stageValidationPair(destination: string, expectedSource: string) {
  match(expectedSource, /^[0-9a-f]{40}$/);
  const git = spawnSync("git", ["-C", repositoryRoot, "rev-parse", "HEAD"], { encoding: "utf8" });
  equal(git.status, 0);
  equal(git.stdout.trim(), expectedSource);
  // Exclusive directory creation; existing or partial staging is never overwritten.
  mkdirSync(destination);
  const shippingManifest = readFileSync(resolve(repositoryRoot, "manifest.json"));
  const shippingMain = readFileSync(resolve(repositoryRoot, "main.js"));
  const priorVersion = process.env.BVP_VALIDATION_PRERELEASE_VERSION;
  const staged = [];
  try {
    for (const platform of ["windows", "ios"] as const) {
      process.env.BVP_VALIDATION_PRERELEASE_VERSION = "0.1.20-bvp.6";
      const built = await buildValidationArtifact(repositoryRoot);
      equal(built.sourceCommit, expectedSource);
      const output = join(destination, platform);
      mkdirSync(output);
      for (const name of ["main.js", "manifest.json", "build-identity.json"]) {
        copyFileSync(join(built.outputDirectory, name), join(output, name), constants.COPYFILE_EXCL);
      }
      const main = readFileSync(join(output, "main.js"));
      const manifest = readFileSync(join(output, "manifest.json"));
      const identity = JSON.parse(readFileSync(join(output, "build-identity.json"), "utf8"));
      equal(identity.schemaVersion, 1);
      equal(identity.sourceCommit, expectedSource);
      equal(identity.productionEntrypoint, "src/main.ts");
      equal(identity.artifact, "main.js");
      equal(identity.artifactSize, statSync(join(output, "main.js")).size);
      equal(identity.artifactSha256, sha256(main));
      equal(identity.artifactSha256, built.artifactSha256);
      equal(identity.manifestSha256, sha256(manifest));
      equal(identity.manifestSha256, built.manifestSha256);
      equal(JSON.parse(manifest.toString("utf8")).id, "brain-google-drive-sync");
      equal(JSON.parse(manifest.toString("utf8")).version, "0.1.20-bvp.6");
      const expected = JSON.parse(shippingManifest.toString("utf8"));
      expected.version = "0.1.20-bvp.6";
      deepEqual(JSON.parse(manifest.toString("utf8")), expected);
      notEqual(sha256(manifest), sha256(shippingManifest), "test-only manifest must differ from shipping version");
      equal(main.includes(BVP_TEST_PLATFORM_NONSHIPPING_SENTINEL), true);
      notEqual(sha256(main), sha256(shippingMain));
      staged.push({ platform, sourceCommit: expectedSource, artifactSize: identity.artifactSize as number,
        artifactSha256: identity.artifactSha256 as string, manifestSha256: identity.manifestSha256 as string,
        identitySha256: sha256(readFileSync(join(output, "build-identity.json"))) });
    }
    equal(staged[0]!.artifactSha256, staged[1]!.artifactSha256);
    equal(staged[0]!.manifestSha256, staged[1]!.manifestSha256, "Windows and iOS must expose one prerelease version");
    equal(staged[0]!.identitySha256, staged[1]!.identitySha256, "matching bytes and source must yield matching build identities");
    deepEqual(readFileSync(resolve(repositoryRoot, "manifest.json")), shippingManifest);
    deepEqual(readFileSync(resolve(repositoryRoot, "main.js")), shippingMain);
    return staged;
  } finally {
    if (priorVersion === undefined) delete process.env.BVP_VALIDATION_PRERELEASE_VERSION;
    else process.env.BVP_VALIDATION_PRERELEASE_VERSION = priorVersion;
  }
}

test("S09 staging operator removes inherited selectors rather than passing empty prerelease values", () => {
  const operator = readFileSync(resolve(repositoryRoot, "dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1"), "utf8");
  const clearAt = operator.indexOf("foreach ($name in @('BVP_VALIDATION_STAGE_ROOT','BVP_VALIDATION_STAGE_SOURCE','BVP_VALIDATION_PRERELEASE_VERSION'))");
  ok(clearAt >= 0);
  const clearEnd = operator.indexOf("if ($StageValidationArtifacts) {", clearAt);
  ok(clearEnd > clearAt);
  match(operator.slice(clearAt, clearEnd), /Remove-Item -LiteralPath \$envPath -ErrorAction Stop/);
  for (const name of ["BVP_VALIDATION_STAGE_ROOT", "BVP_VALIDATION_STAGE_SOURCE", "BVP_VALIDATION_PRERELEASE_VERSION"]) {
    equal(operator.includes("[Environment]::SetEnvironmentVariable('" + name + "', $null, 'Process')"), false);
  }
  // The actual child process is also tested below in the explicit staging run.
});

test("S09 current validation artifacts stage paired immutable identities without overwrite or shipping changes", async () => {
  const configured = process.env.BVP_VALIDATION_STAGE_ROOT;
  const expected = process.env.BVP_VALIDATION_STAGE_SOURCE;
  if (configured !== undefined) equal(process.env.BVP_VALIDATION_PRERELEASE_VERSION, undefined);
  // Both staging selectors must be present, or neither. Normal PHX-CI runs
  // exercise the same packaging and collision oracle in disposable test storage.
  equal(configured === undefined, expected === undefined);
  const git = spawnSync("git", ["-C", repositoryRoot, "rev-parse", "HEAD"], { encoding: "utf8" });
  equal(git.status, 0);
  const source = git.stdout.trim();
  const scratch = mkdtempSync(resolve(repositoryRoot, ".test-build", "s09-stage-"));
  try {
    await rejects(() => stageValidationPair(join(scratch, "wrong-source"), "0".repeat(40)));
    equal(existsSync(join(scratch, "wrong-source")), false);
    const occupied = join(scratch, "occupied");
    mkdirSync(occupied);
    await rejects(() => stageValidationPair(occupied, source));
    deepEqual(realpathSync(occupied), realpathSync(join(scratch, "occupied")));
    let destination = join(scratch, "pair");
    if (configured !== undefined && expected !== undefined) {
      equal(process.platform, "win32");
      match(configured, /^C:\\temp\\[0-9a-f]{32}\\validation-artifacts$/i);
      equal(expected, source);
      equal(resolve(configured).toLowerCase(), configured.toLowerCase());
      equal(realpathSync(dirname(configured)).toLowerCase(), dirname(configured).toLowerCase());
      destination = configured;
    }
    const identities = await stageValidationPair(destination, source);
    await rejects(() => stageValidationPair(destination, source));
    for (const identity of identities) {
      equal(sha256(readFileSync(join(destination, identity.platform, "main.js"))), identity.artifactSha256);
      equal(sha256(readFileSync(join(destination, identity.platform, "manifest.json"))), identity.manifestSha256);
      equal(sha256(readFileSync(join(destination, identity.platform, "build-identity.json"))), identity.identitySha256);
    }
    if (configured !== undefined) console.log("BVP_VALIDATION_STAGE_IDENTITIES=" + JSON.stringify(identities));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
