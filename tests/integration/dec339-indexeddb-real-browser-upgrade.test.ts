import assert from "node:assert/strict";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { build } from "esbuild";

interface BrowserResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly activation?: {
    readonly nominal: { readonly seed: { readonly canonicalBytes: readonly number[]; readonly backupId: string }; readonly upgrade: { readonly status: string }; readonly retry: { readonly status: string }; readonly compatible: { readonly canonicalBytes: readonly number[] }; readonly backup: { readonly canonicalBytes: readonly number[] }; readonly oldBackup: { readonly canonicalBytes: readonly number[] }; readonly version: { readonly version: number } };
    readonly blocked: { readonly seed: { readonly canonicalBytes: readonly number[] }; readonly first: { readonly status: string; readonly reason?: string }; readonly beforeRetry: { readonly version: number }; readonly backupBeforeRetry: { readonly status: string }; readonly retry: { readonly status: string }; readonly backup: { readonly canonicalBytes: readonly number[] } };
    readonly faults: readonly { readonly mode: string; readonly outcome: { readonly status: string; readonly reason?: string }; readonly before: { readonly canonicalBytes: readonly number[] }; readonly after: { readonly canonicalBytes: readonly number[] }; readonly version: { readonly version: number }; readonly backup: { readonly status: string; readonly canonicalBytes: readonly number[] | null } }[];
    readonly fresh: { readonly outcome: { readonly status: string }; readonly version: { readonly version: number }; readonly canonical: { readonly canonicalBytes: readonly number[] | null }; readonly backup: { readonly status: string } };
    readonly missing: { readonly outcome: { readonly status: string; readonly reason?: string }; readonly version: { readonly version: number }; readonly backup: { readonly status: string } };
  };
  readonly cooperative?: {
    readonly seed: { readonly status: string; readonly canonicalBytes: readonly number[] | null; readonly backupId: string };
    readonly upgrade: { readonly status: string; readonly reason: string | null };
    readonly legacyAfter: { readonly status: string; readonly name?: string; readonly message?: string };
    readonly compatible: { readonly status: string; readonly canonicalBytes: readonly number[] | null };
    readonly backup: { readonly status: string; readonly canonicalBytes: readonly number[] | null };
    readonly version: { readonly status: string; readonly version: number };
  };
  readonly blocked?: {
    readonly topology: {
      readonly blockerFrame: string;
      readonly upgraderFrame: string;
      readonly releaseFrame: string;
      readonly blockedCompletionSequence: number;
      readonly releaseCompletionSequence: number;
    };
    readonly seed: { readonly status: string; readonly canonicalBytes: readonly number[] | null; readonly backupId: string };
    readonly blocker: { readonly status: string; readonly version: number };
    readonly blockedUpgrade: { readonly status: string; readonly reason: string | null };
    readonly close: { readonly status: string };
    readonly retry: { readonly status: string; readonly reason: string | null };
    readonly compatible: { readonly status: string; readonly canonicalBytes: readonly number[] | null };
    readonly backup: { readonly status: string; readonly canonicalBytes: readonly number[] | null };
    readonly version: { readonly status: string; readonly version: number };
  };
}

function edgeExecutable(): string | null {
  const candidates = [
    process.env.PROGRAMFILES ? join(process.env.PROGRAMFILES, "Microsoft", "Edge", "Application", "msedge.exe") : "",
    process.env["PROGRAMFILES(X86)"] ? join(process.env["PROGRAMFILES(X86)"], "Microsoft", "Edge", "Application", "msedge.exe") : "",
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Microsoft", "Edge", "Application", "msedge.exe") : "",
  ].filter(Boolean);
  return candidates.find(existsSync) ?? null;
}

function frameHtml(): string {
  return `<!doctype html>
<meta charset="utf-8">
<script src="/bundle.js"></script>
<script>
"use strict";
window.addEventListener("message", async event => {
  if (event.origin !== location.origin) return;
  const message = event.data || {};
  if (!message.id || !message.command) return;
  try {
    const value = await BU06Harness.run(message.command, message.args);
    parent.postMessage({
      kind: "response",
      id: message.id,
      frameId: new URLSearchParams(location.search).get("id"),
      ok: true,
      value,
    }, location.origin);
  } catch (error) {
    parent.postMessage({
      kind: "response",
      id: message.id,
      frameId: new URLSearchParams(location.search).get("id"),
      ok: false,
      error: error && error.stack ? String(error.stack) : String(error),
    }, location.origin);
  }
});
parent.postMessage({
  kind: "ready",
  frameId: new URLSearchParams(location.search).get("id"),
}, location.origin);
</script>`;
}

function rootHtml(cooperativeDb: string, blockedDb: string): string {
  return `<!doctype html>
<meta charset="utf-8">
<title>WS-02 BU-06 real IndexedDB arbitration</title>
<iframe id="a" src="/frame.html?id=a"></iframe>
<iframe id="b" src="/frame.html?id=b"></iframe>
<script>
"use strict";
const cooperativeDb = ${JSON.stringify(cooperativeDb)};
const blockedDb = ${JSON.stringify(blockedDb)};
const a = document.getElementById("a");
const b = document.getElementById("b");
const pending = new Map();
const readyFrames = new Set();
const readyWaiters = new Map();
let sequence = 0;
window.addEventListener("message", event => {
  if (event.origin !== location.origin || !event.data) return;
  if (event.data.kind === "ready" && event.data.frameId) {
    readyFrames.add(event.data.frameId);
    const waiter = readyWaiters.get(event.data.frameId);
    if (waiter) {
      readyWaiters.delete(event.data.frameId);
      clearTimeout(waiter.timer);
      waiter.resolve();
    }
    return;
  }
  if (event.data.kind !== "response") return;
  const waiter = pending.get(event.data.id);
  if (!waiter) return;
  pending.delete(event.data.id);
  clearTimeout(waiter.timer);
  if (event.source !== waiter.expectedSource || event.data.frameId !== waiter.expectedFrameId) {
    waiter.reject(new Error(
      "frame-identity-mismatch:" + waiter.expectedFrameId + ":" + String(event.data.frameId)));
    return;
  }
  if (event.data.ok) waiter.resolve({
    value: event.data.value,
    frameId: event.data.frameId,
    completedSequence: ++sequence,
  });
  else waiter.reject(new Error(event.data.error || "frame-command-failed"));
});
function ready(frameId) {
  if (readyFrames.has(frameId)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      readyWaiters.delete(frameId);
      reject(new Error("frame-ready-timeout:" + frameId));
    }, 30000);
    readyWaiters.set(frameId, { resolve, reject, timer });
  });
}
function command(frame, frameId, name, databaseName, extra = {}) {
  return new Promise((resolve, reject) => {
    const id = "cmd-" + (++sequence);
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("frame-command-timeout:" + frameId + ":" + name));
    }, 30000);
    pending.set(id, {
      resolve,
      reject,
      timer,
      expectedSource: frame.contentWindow,
      expectedFrameId: frameId,
    });
    frame.contentWindow.postMessage({ id, command: name, args: { databaseName, ...extra } }, location.origin);
  });
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function postResult(value) {
  await fetch("/result", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
  });
}
(async () => {
  try {
    await Promise.all([ready("a"), ready("b")]);

    const cooperativeSeedResult = await command(a, "a", "seedLegacy", cooperativeDb);
    const cooperativeUpgradeResult = await command(b, "b", "upgradeSnapshot", cooperativeDb);
    const cooperativeLegacyAfterResult = await command(a, "a", "readLegacy", cooperativeDb);
    const cooperativeCompatibleResult = await command(b, "b", "readCompatible", cooperativeDb);
    const cooperativeBackupResult = await command(
      b, "b", "readBackup", cooperativeDb, { backupId: cooperativeSeedResult.value.backupId });
    const cooperativeVersionResult = await command(b, "b", "databaseVersion", cooperativeDb);

    const blockedSeedResult = await command(a, "a", "seedLegacy", blockedDb);
    const blockerResult = await command(a, "a", "openBlocker", blockedDb);
    const blockedUpgradeResult = await command(b, "b", "upgradeSnapshot", blockedDb);
    const closeResult = await command(a, "a", "closeBlocker", blockedDb);
    await delay(500);
    const retryResult = await command(b, "b", "upgradeSnapshot", blockedDb);
    const blockedCompatibleResult = await command(b, "b", "readCompatible", blockedDb);
    const blockedBackupResult = await command(
      b, "b", "readBackup", blockedDb, { backupId: blockedSeedResult.value.backupId });
    const blockedVersionResult = await command(b, "b", "databaseVersion", blockedDb);

    // Exercise the new production activation path in the same real browser
    // and retain every original WS-02 BU-06 assertion below.
    const activationDb = cooperativeDb + "-activation";
    const activationSeed = (await command(a, "a", "seedLegacy", activationDb)).value;
    const activationUpgrade = (await command(b, "b", "activateInventory", activationDb)).value;
    const activationRetry = (await command(b, "b", "activateInventory", activationDb)).value;
    const activationCanonical = (await command(b, "b", "readCompatible", activationDb)).value;
    const activationBackup = (await command(b, "b", "readBackup", activationDb, { backupId: "backup:inventory-v2" })).value;
    const activationOldBackup = (await command(b, "b", "readBackup", activationDb, { backupId: activationSeed.backupId })).value;
    const activationVersion = (await command(b, "b", "databaseVersion", activationDb)).value;

    const blockedActivationDb = blockedDb + "-activation";
    const blockedActivationSeed = (await command(a, "a", "seedLegacy", blockedActivationDb)).value;
    await command(a, "a", "openBlocker", blockedActivationDb);
    const blockedActivationFirst = (await command(b, "b", "activateInventory", blockedActivationDb)).value;
    await command(a, "a", "closeBlocker", blockedActivationDb);
    await delay(500);
    const beforeRetry = (await command(b, "b", "databaseVersion", blockedActivationDb)).value;
    const backupBeforeRetry = (await command(b, "b", "readBackup", blockedActivationDb, { backupId: "backup:inventory-v2" })).value;
    const blockedActivationRetry = (await command(b, "b", "activateInventory", blockedActivationDb)).value;
    const blockedActivationBackup = (await command(b, "b", "readBackup", blockedActivationDb, { backupId: "backup:inventory-v2" })).value;

    const faults = [];
    for (const mode of ["wrong-vault", "wrong-device", "retired", "corrupt", "backup-collision"]) {
      const db = activationDb + "-" + mode;
      const before = (await command(a, "a", "seedMigrationFault", db, { mode })).value;
      const outcome = (await command(b, "b", "activateInventory", db, { mode })).value;
      const after = (await command(b, "b", "readCompatible", db)).value;
      const version = (await command(b, "b", "databaseVersion", db)).value;
      const backup = (await command(b, "b", "readBackup", db, { backupId: "backup:inventory-v2" })).value;
      faults.push({ mode, before, outcome, after, version, backup });
    }
    const freshDb = activationDb + "-fresh";
    const fresh = {
      outcome: (await command(b, "b", "activateInventory", freshDb, { mode: "fresh" })).value,
      version: (await command(b, "b", "databaseVersion", freshDb)).value,
      canonical: (await command(b, "b", "readCompatible", freshDb)).value,
      backup: (await command(b, "b", "readBackup", freshDb, { backupId: "backup:inventory-v2" })).value,
    };
    const missingDb = activationDb + "-missing";
    await command(a, "a", "openBlocker", missingDb);
    await command(a, "a", "closeBlocker", missingDb);
    const missing = {
      outcome: (await command(b, "b", "activateInventory", missingDb)).value,
      version: (await command(b, "b", "databaseVersion", missingDb)).value,
      backup: (await command(b, "b", "readBackup", missingDb, { backupId: "backup:inventory-v2" })).value,
    };
    await postResult({
      ok: true,
      activation: {
        nominal: { seed: activationSeed, upgrade: activationUpgrade, retry: activationRetry, compatible: activationCanonical, backup: activationBackup, oldBackup: activationOldBackup, version: activationVersion },
        blocked: { seed: blockedActivationSeed, first: blockedActivationFirst, beforeRetry, backupBeforeRetry, retry: blockedActivationRetry, backup: blockedActivationBackup },
        faults, fresh, missing,
      },
      cooperative: {
        seed: cooperativeSeedResult.value,
        upgrade: cooperativeUpgradeResult.value,
        legacyAfter: cooperativeLegacyAfterResult.value,
        compatible: cooperativeCompatibleResult.value,
        backup: cooperativeBackupResult.value,
        version: cooperativeVersionResult.value,
      },
      blocked: {
        topology: {
          blockerFrame: blockerResult.frameId,
          upgraderFrame: blockedUpgradeResult.frameId,
          releaseFrame: closeResult.frameId,
          blockedCompletionSequence: blockedUpgradeResult.completedSequence,
          releaseCompletionSequence: closeResult.completedSequence,
        },
        seed: blockedSeedResult.value,
        blocker: blockerResult.value,
        blockedUpgrade: blockedUpgradeResult.value,
        close: closeResult.value,
        retry: retryResult.value,
        compatible: blockedCompatibleResult.value,
        backup: blockedBackupResult.value,
        version: blockedVersionResult.value,
      },
    });
  } catch (error) {
    await postResult({ ok: false, error: error && error.stack ? String(error.stack) : String(error) });
  }
})();
</script>`;
}

async function requestBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

async function stopBrowser(browser: ChildProcessWithoutNullStreams | undefined): Promise<void> {
  if (!browser || browser.exitCode !== null) return;
  await new Promise<void>(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    browser.once("exit", finish);
    try { browser.kill(); } catch { finish(); return; }
    setTimeout(finish, 5000).unref();
  });
}

test("WS-02 BU-06 real Edge contexts arbitrate v1→v2 upgrade, blocking and rollback safely", {
  skip: process.platform !== "win32",
  timeout: 150000,
}, async () => {
  const edge = edgeExecutable();
  assert.ok(edge, "Microsoft Edge is required on Windows for the real multi-context IndexedDB gate");

  const temp = mkdtempSync(join(tmpdir(), "brain-ws02-bu06-"));
  const bundlePath = join(temp, "browser-harness.js");
  const profilePath = join(temp, "edge-profile");
  const harnessEntry = join(process.cwd(), "tests", "browser", "dec339-real-idb-context-harness.ts");
  await build({
    entryPoints: [harnessEntry],
    outfile: bundlePath,
    bundle: true,
    format: "iife",
    globalName: "BU06Harness",
    platform: "browser",
    target: ["chrome120"],
    sourcemap: false,
    logLevel: "silent",
  });
  const bundle = readFileSync(bundlePath);
  const cooperativeDb = `brain-bu06-cooperative-${randomUUID()}`;
  const blockedDb = `brain-bu06-blocked-${randomUUID()}`;

  let resolveResult!: (value: BrowserResult) => void;
  let rejectResult!: (error: Error) => void;
  const resultPromise = new Promise<BrowserResult>((resolve, reject) => {
    resolveResult = resolve;
    rejectResult = reject;
  });

  const server = createServer((request: IncomingMessage, response: ServerResponse) => {
    void (async () => {
      try {
        const url = new URL(request.url ?? "/", "http://127.0.0.1");
        if (request.method === "GET" && url.pathname === "/bundle.js") {
          response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
          response.end(bundle);
          return;
        }
        if (request.method === "GET" && url.pathname === "/frame.html") {
          response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
          response.end(frameHtml());
          return;
        }
        if (request.method === "POST" && url.pathname === "/result") {
          const value = JSON.parse(await requestBody(request)) as BrowserResult;
          response.writeHead(204);
          response.end();
          resolveResult(value);
          return;
        }
        if (request.method === "GET" && url.pathname === "/") {
          response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
          response.end(rootHtml(cooperativeDb, blockedDb));
          return;
        }
        response.writeHead(404);
        response.end("not found");
      } catch (cause) {
        response.writeHead(500);
        response.end("server-error");
        rejectResult(cause instanceof Error ? cause : new Error(String(cause)));
      }
    })();
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const url = `http://127.0.0.1:${address.port}/`;

  let browser: ChildProcessWithoutNullStreams | undefined;
  let stdout = "";
  let stderr = "";
  try {
    browser = spawn(edge, [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      `--user-data-dir=${profilePath}`,
      url,
    ], { stdio: "pipe", windowsHide: true });
    browser.stdout.setEncoding("utf8");
    browser.stderr.setEncoding("utf8");
    browser.stdout.on("data", chunk => { stdout += String(chunk); });
    browser.stderr.on("data", chunk => { stderr += String(chunk); });
    browser.once("error", error => rejectResult(error));
    browser.once("exit", code => {
      rejectResult(new Error(
        `Edge exited before result with code ${String(code)}\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`));
    });

    const result = await Promise.race([
      resultPromise,
      new Promise<BrowserResult>((_, reject) => setTimeout(() => reject(new Error(
        `Timed out waiting for real-browser IndexedDB result\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`)), 120000)),
    ]);
    assert.equal(result.ok, true, result.error ?? `browser gate failed\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
    assert.ok(result.cooperative);
    assert.ok(result.blocked);
    assert.ok(result.activation, "the actual default-on migration path must execute");
    const activation = result.activation;
    assert.equal(activation.nominal.upgrade.status, "established");
    assert.equal(activation.nominal.retry.status, "established");
    assert.equal(activation.nominal.version.version, 2);
    assert.deepEqual(activation.nominal.compatible.canonicalBytes, activation.nominal.seed.canonicalBytes);
    assert.deepEqual(activation.nominal.backup.canonicalBytes, activation.nominal.seed.canonicalBytes,
      "the migration itself must create the backup from the original canonical bytes");
    assert.deepEqual(activation.nominal.oldBackup.canonicalBytes, activation.nominal.seed.canonicalBytes);
    assert.equal(activation.blocked.first.status, "blocked");
    assert.match(activation.blocked.first.reason ?? "", /upgrade-blocked/);
    assert.equal(activation.blocked.beforeRetry.version, 1,
      "an already reported blocked upgrade must not commit late after the blocker releases");
    assert.equal(activation.blocked.backupBeforeRetry.status, "missing");
    assert.equal(activation.blocked.retry.status, "established");
    assert.deepEqual(activation.blocked.backup.canonicalBytes, activation.blocked.seed.canonicalBytes);
    assert.deepEqual(activation.faults.map(fault => fault.mode),
      ["wrong-vault", "wrong-device", "retired", "corrupt", "backup-collision"]);
    for (const fault of activation.faults) {
      assert.equal(fault.outcome.status, "blocked", fault.mode);
      assert.equal(fault.version.version, 1, fault.mode + ": failed migration must not advance the schema");
      assert.deepEqual(fault.after.canonicalBytes, fault.before.canonicalBytes, fault.mode + ": canonical data changed");
      if (fault.mode === "backup-collision") {
        assert.deepEqual(fault.backup.canonicalBytes, [91, 92], "must never overwrite an existing migration backup");
      } else {
        assert.equal(fault.backup.status, "missing", fault.mode + ": failed transaction left a backup");
      }
    }
    assert.equal(activation.fresh.outcome.status, "established");
    assert.equal(activation.fresh.version.version, 2);
    assert.equal(activation.fresh.canonical.canonicalBytes, null, "fresh schema creation cannot fabricate authority");
    assert.equal(activation.fresh.backup.status, "missing");
    assert.equal(activation.missing.outcome.status, "blocked");
    assert.match(activation.missing.outcome.reason ?? "", /expected-state-missing/);
    assert.equal(activation.missing.version.version, 1);
    assert.equal(activation.missing.backup.status, "missing");

    assert.equal(result.cooperative.seed.status, "saved");
    assert.equal(result.cooperative.upgrade.status, "trusted-fence");
    assert.equal(result.cooperative.version.version, 2);
    assert.equal(result.cooperative.legacyAfter.status, "error");
    assert.equal(result.cooperative.legacyAfter.name, "VersionError");
    assert.deepEqual(
      result.cooperative.compatible.canonicalBytes,
      result.cooperative.seed.canonicalBytes,
      "v2-aware rollback reader must preserve exact canonical authority bytes after real upgrade",
    );
    assert.equal(result.cooperative.backup.status, "read");
    assert.deepEqual(
      result.cooperative.backup.canonicalBytes,
      result.cooperative.seed.canonicalBytes,
      "pre-upgrade backup must survive the real additive v2 upgrade byte-for-byte",
    );

    assert.equal(result.blocked.topology.blockerFrame, "a",
      "the deliberately noncooperating v1 blocker must originate in frame A");
    assert.equal(result.blocked.topology.upgraderFrame, "b",
      "the production v2 upgrade must execute in independent frame B");
    assert.equal(result.blocked.topology.releaseFrame, "a",
      "the blocker must be released from its originating frame A");
    assert.notEqual(result.blocked.topology.blockerFrame, result.blocked.topology.upgraderFrame,
      "blocked-upgrade evidence must use different browsing contexts");
    assert.ok(
      result.blocked.topology.blockedCompletionSequence < result.blocked.topology.releaseCompletionSequence,
      "the cross-context blocked result must be observed before frame A releases its blocker",
    );
    assert.equal(result.blocked.seed.status, "saved");
    assert.equal(result.blocked.blocker.status, "open");
    assert.equal(result.blocked.blocker.version, 1);
    assert.equal(result.blocked.blockedUpgrade.status, "recovery-required",
      "a non-cooperating stale context must block the production v2 open fail-closed");
    assert.equal(result.blocked.close.status, "closed");
    assert.equal(result.blocked.retry.status, "trusted-fence",
      "the production inventory store must be retryable after the blocker releases");
    assert.equal(result.blocked.version.version, 2);
    assert.deepEqual(
      result.blocked.compatible.canonicalBytes,
      result.blocked.seed.canonicalBytes,
      "blocked/late upgrade completion must not change canonical authority bytes",
    );
    assert.equal(result.blocked.backup.status, "read");
    assert.deepEqual(
      result.blocked.backup.canonicalBytes,
      result.blocked.seed.canonicalBytes,
      "blocked/late upgrade completion must preserve the pre-upgrade backup byte-for-byte",
    );
  } finally {
    await stopBrowser(browser);
    await new Promise<void>(resolve => server.close(() => resolve()));
    rmSync(temp, { recursive: true, force: true, maxRetries: 30, retryDelay: 100 });
  }
});
