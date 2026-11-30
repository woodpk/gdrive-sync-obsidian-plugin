import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import test from "node:test";
import type { VaultPath } from "../../src/contracts";
import { contractId } from "../../src/contracts";
import { DEFAULT_SETTINGS, PluginDataRepository, pairingStorageKey, type BrainSyncSettings } from "../../src/product/plugin-data";

function gate(): { readonly promise: Promise<void>; release(): void } {
  let release!: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
}

async function waitForEntry(entry: Promise<void>, operation: Promise<void>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      entry,
      operation.then(
        () => { throw new Error("initializer completed before reaching controlled adapter seam"); },
        error => { throw error; },
      ),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("initializer did not reach controlled adapter seam")), 5_000);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function runtimeClass() {
  // This test's Obsidian stub must not share the top-level mock path with
  // independent Node test processes: they can concurrently replace/open it on
  // Windows. The compiled product modules resolve .test-build/src/node_modules
  // before .test-build/node_modules, so use this narrower mock location.
  // No live vault/Drive is opened; all runtime assertions remain unchanged.
  const location = ".test-build/src/node_modules/obsidian";
  mkdirSync(location, { recursive: true });
  writeFileSync(location + "/index.js",
    'class Notice { constructor(message) { this.message = message; } }\n' +
    'module.exports = { Notice, Platform: { isDesktopApp: false, isMobile: true }, requestUrl: async () => { throw new Error("Live request forbidden"); } };\n',
    "utf8");
  return (await import("../../src/product/runtime")).ProductRuntime;
}

function initialSettings(): BrainSyncSettings {
  return {
    ...DEFAULT_SETTINGS,
    // This pre-existing lifecycle fixture uses a minimal non-IDB stub and explicitly exercises the legacy rollback route.
    verifiedInventoryPlanningEnabled: false,
    oauthClientId: "client",
    oauthRedirectUri: "https://example.invalid/callback",
    deviceIdentity: "device:existing",
    vaultIdentity: "vault:existing",
    remoteRootId: "root:existing",
    pairingStateNamespace: "epoch:existing",
    firstSyncCompleted: true,
    startupResumeEnabled: false,
    localChangeEnabled: false,
    periodicEnabled: false,
  };
}

async function harness(onWrite?: (sequence: number) => Promise<void>) {
  const ProductRuntime = await runtimeClass();
  const original = initialSettings();
  let disk: unknown = { settings: original, syncAttention: [], audit: [] };
  let current = original;
  let writes = 0;
  const repository = new PluginDataRepository({
    loadData: async () => disk,
    dataFileExists: async () => true,
    saveData: async next => {
      ++writes;
      if (onWrite) await onWrite(writes);
      disk = structuredClone(next);
    },
  });
  current = await repository.loadSettings();
  const files = new Map<string, string>();
  const folders = new Set<string>();
  const adapter = {
    exists: async (path: string) => files.has(path) || folders.has(path),
    read: async (path: string) => {
      const value = files.get(path);
      if (value === undefined) throw new Error("missing " + path);
      return value;
    },
    write: async (path: string, value: string) => { files.set(path, value); },
    rename: async (from: string, to: string) => {
      const value = files.get(from);
      if (value === undefined) throw new Error("missing " + from);
      files.delete(from); files.set(to, value);
    },
    remove: async (path: string) => { files.delete(path); },
    mkdir: async (path: string) => { folders.add(path); },
    stat: async (path: string) => folders.has(path) ?
      { type: "folder", ctime: 0, mtime: 0, size: 0 } :
      files.has(path) ? { type: "file", ctime: 0, mtime: 0, size: files.get(path)!.length } : null,
  };
  const app = {
    secretStorage: { getSecret: () => null, setSecret: () => undefined, deleteSecret: () => undefined },
    vault: { adapter, on: () => ({}), offref: () => undefined },
  };
  const host = {
    app: app as never,
    plugin: { registerObsidianProtocolHandler: () => undefined } as never,
    data: repository,
    settings: () => current,
    mutateSettings: async (update: (value: BrainSyncSettings) => BrainSyncSettings) => {
      current = await repository.mutateSettings(update);
      return current;
    },
    notify: (_message: string) => undefined,
  };
  const runtime = new ProductRuntime(host);
  return {
    runtime, host, repository, original,
    current: () => current, persisted: () => disk,
    writes: () => writes, files, adapter,
  };
}

type RuntimeInternals = Record<string, unknown>;
function localFixture(onDispose: () => void) {
  return {
    activeConfigurationDirectory: async () => contractId<"VaultPath">(".obsidian") as VaultPath,
    onLifecycle: () => () => undefined,
    onChange: () => () => undefined,
    dispose: onDispose,
  };
}

test("F02-01: deauthorization revokes entry points immediately but waits for atomic/durable completion before unpairing", async () => {
  const h = await harness();
  const events: string[] = [];
  const inFlight = gate();
  let cancellationAccepted = false;
  let localDeletes = 0;
  let remoteDeletes = 0;
  const controller = {
    beginRuntimeDisposal: () => {
      if (!cancellationAccepted) { cancellationAccepted = true; events.push("cancel"); }
      return inFlight.promise;
    },
    request: async () => cancellationAccepted ?
      { status: "rejected", reason: "runtime retired" } : { status: "accepted" },
  };
  const scheduler = { stop: () => { events.push("stop"); } };
  const oauth = { clearTokens: () => { events.push("tokens-clear"); }, retirePendingOperations: () => undefined };
  const local = { dispose: () => events.push("local-dispose"), trash: async () => { localDeletes++; } };
  const drive = { trash: async () => { remoteDeletes++; } };
  Object.assign(h.runtime as unknown as RuntimeInternals, { controller, scheduler, boundary: { oauth, drive }, local, rawLocalDisposable: local.dispose });
  const previousKey = pairingStorageKey("brain-google-drive-sync", h.original);
  const unpair = h.runtime.deauthorize();
  assert.equal(cancellationAccepted, true, "cancel intent must precede the first asynchronous wait");
  assert.ok(events.includes("stop"));
  assert.ok(events.includes("tokens-clear"));
  assert.equal(h.current().remoteRootId, "root:existing");
  assert.equal(h.writes(), 0, "durable pairing must not change while atomic operation is suspended");
  assert.equal((await controller.request()).status, "rejected", "retired run must accept no new operation");
  await Promise.resolve();
  assert.equal(h.writes(), 0);
  assert.equal(events.filter(event => event === "local-dispose").length, 0, "adapter must remain alive while the old controller is quiescing");
  assert.equal(events.filter(event => event === "stop").length, 1, "scheduler retirement must be synchronous and unique");

  events.push("atomic-mutation-verified");
  events.push("old-epoch-state-committed");
  inFlight.release();
  await unpair;
  events.push("unpair-committed");
  assert.ok(events.indexOf("cancel") < events.indexOf("old-epoch-state-committed"));
  assert.ok(events.indexOf("old-epoch-state-committed") < events.indexOf("unpair-committed"));
  assert.equal(h.current().remoteRootId, "");
  assert.notEqual(pairingStorageKey("brain-google-drive-sync", h.current()), previousKey);
  assert.equal(h.current().firstSyncCompleted, false);
  assert.equal(h.current().startupResumeEnabled, false);
  assert.equal(h.current().localChangeEnabled, false);
  assert.equal(h.current().periodicEnabled, false);
  assert.equal(localDeletes, 0);
  assert.equal(remoteDeletes, 0);
  assert.ok(events.includes("local-dispose"));
  assert.equal(events.filter(event => event === "stop").length, 1, "deauthorization must stop its scheduler exactly once");
  assert.equal(events.filter(event => event === "local-dispose").length, 1, "local adapter lifetime must end exactly once");
  const restart = new PluginDataRepository({
    loadData: async () => h.persisted(), dataFileExists: async () => true,
    saveData: async () => { throw new Error("read-only restart"); },
  });
  assert.equal((await restart.loadSettings()).remoteRootId, "", "unpair survives restart");
});

test("F02-01: failed durable unpairing does not restore old run authority or silently change persisted namespace", async () => {
  const h = await harness(async sequence => {
    if (sequence === 1) throw new Error("injected unpair persistence failure");
  });
  const events: string[] = [];
  let deleteCount = 0;
  const controller = { beginRuntimeDisposal: async () => { events.push("cancel"); } };
  const oauth = { clearTokens: () => events.push("tokens-clear"), retirePendingOperations: () => undefined };
  Object.assign(h.runtime as unknown as RuntimeInternals, {
    controller,
    scheduler: { stop: () => events.push("stop") },
    boundary: { oauth, drive: { trash: async () => { deleteCount++; } } },
    local: { dispose: () => events.push("local-dispose"), trash: async () => { deleteCount++; } },
  });
  await assert.rejects(h.runtime.deauthorize(), /injected unpair persistence failure/);
  assert.ok(events.includes("cancel"));
  assert.ok(events.includes("tokens-clear"));
  assert.equal(h.runtime.productController(), undefined, "old controller must remain retired after failed unpair");
  assert.equal(h.current().remoteRootId, "root:existing");
  assert.equal(h.current().pairingStateNamespace, "epoch:existing");
  assert.equal(deleteCount, 0);
  const restart = new PluginDataRepository({
    loadData: async () => h.persisted(), dataFileExists: async () => true,
    saveData: async () => { throw new Error("read-only restart"); },
  });
  assert.equal((await restart.loadSettings()).remoteRootId, "root:existing");
  // A separate deliberate retry may complete; failed write must not be
  // reinterpreted as having already removed the pairing.
  await h.runtime.deauthorize();
  assert.equal(h.current().remoteRootId, "");
  assert.notEqual(h.current().pairingStateNamespace, "epoch:existing");
  assert.equal(events.filter(event => event === "stop").length, 1, "retry must not stop an already detached scheduler");
  const retried = new PluginDataRepository({
    loadData: async () => h.persisted(), dataFileExists: async () => true,
    saveData: async () => { throw new Error("read-only restart"); },
  });
  assert.equal((await retried.loadSettings()).remoteRootId, "", "explicit retry must survive a subsequent restart");
});

test("F02-02: later initialize supersedes initializer suspended at adapter await, retires its adapter, and is sole runtime owner", async () => {
  const h = await harness();
  const originalIndexedDb = globalThis.indexedDB;
  Object.defineProperty(globalThis, "indexedDB", { value: {} as IDBFactory, configurable: true, writable: true });
  const firstAdapterGate = gate();
  let signalAdapterEntered!: () => void;
  const firstAdapterEntered = new Promise<void>(resolve => { signalAdapterEntered = resolve; });
  const disposed: string[] = [];
  let invoked = 0;
  Object.assign(h.runtime as unknown as RuntimeInternals, {
    createLocalAdapter: async () => {
      const iteration = ++invoked;
      if (iteration === 1) { signalAdapterEntered(); await firstAdapterGate.promise; }
      return localFixture(() => disposed.push("adapter:" + iteration));
    },
  });
  try {
    const superseded = h.runtime.initialize();
    await waitForEntry(firstAdapterEntered, superseded);
    assert.equal(invoked, 1, "first initializer must reach the controlled adapter seam");
    const latest = h.runtime.initialize();
    firstAdapterGate.release();
    await assert.rejects(superseded, /Runtime initialization was retired/);
    await latest;
    assert.equal(invoked, 2);
    assert.ok(disposed.includes("adapter:1"), "obsolete initialization must dispose its local adapter");
    assert.ok(h.runtime.productController(), "successor must own a fully constructed controller");
    assert.ok(h.runtime.googleBoundary(), "successor must own the active Google boundary");
    const current = h.runtime.productController();
    await Promise.resolve();
    assert.equal(h.runtime.productController(), current, "retired initializer cannot overwrite successor");
    assert.equal(h.current().remoteRootId, "root:existing");
  } finally {
    firstAdapterGate.release();
    await h.runtime.disposeProduct();
    await h.runtime.disposeProduct(); // disposal is idempotent across repeated shutdown requests
    Object.defineProperty(globalThis, "indexedDB", { value: originalIndexedDb, configurable: true, writable: true });
  }
  assert.deepEqual(disposed, ["adapter:1", "adapter:2"], "each adapter, including the successfully published replacement, must be disposed exactly once");
});

test("F02-02: deauthorization while initialize awaits adapter prevents publication of either stale controller or old remote boundary", async () => {
  const h = await harness();
  const firstAdapterGate = gate();
  let entered!: () => void;
  const adapterEntered = new Promise<void>(resolve => { entered = resolve; });
  let disposed = 0;
  Object.assign(h.runtime as unknown as RuntimeInternals, {
    createLocalAdapter: async () => {
      entered();
      await firstAdapterGate.promise;
      return localFixture(() => { disposed++; });
    },
  });
  const originalIndexedDb = globalThis.indexedDB;
  Object.defineProperty(globalThis, "indexedDB", { value: {} as IDBFactory, configurable: true, writable: true });
  try {
    const initialization = h.runtime.initialize();
    await waitForEntry(adapterEntered, initialization);
    const unpair = h.runtime.deauthorize();
    firstAdapterGate.release();
    await assert.rejects(initialization, /Runtime initialization was retired/);
    await unpair;
    assert.equal(disposed, 1);
    assert.equal(h.runtime.productController(), undefined);
    assert.equal(h.runtime.googleBoundary(), undefined);
    assert.equal(h.current().remoteRootId, "");
    assert.equal(h.current().firstSyncCompleted, false);
    assert.notEqual(h.current().pairingStateNamespace, "epoch:existing");
  } finally {
    firstAdapterGate.release();
    await h.runtime.disposeProduct();
    Object.defineProperty(globalThis, "indexedDB", { value: originalIndexedDb, configurable: true, writable: true });
  }
});


test("LIFE-002: failed controller quiescence still releases raw adapter and attention persistence exactly once", async () => {
  const h = await harness();
  const events: string[] = [];
  Object.assign(h.runtime as unknown as RuntimeInternals, {
    controller: { beginRuntimeDisposal: async () => { events.push("quiesce"); throw new Error("injected quiescence failure"); } },
    scheduler: { stop: () => events.push("stop") },
    rawLocalDisposable: () => events.push("raw-local-dispose"),
    attentionPersistence: { dispose: () => events.push("attention-dispose") },
  });
  await assert.rejects(h.runtime.disposeProduct(), /injected quiescence failure/);
  assert.deepEqual(events, ["stop", "quiesce", "raw-local-dispose", "attention-dispose"]);
  assert.equal(h.runtime.productController(), undefined, "a rejected disposal must not restore stale controller authority");
  await h.runtime.disposeProduct();
  assert.deepEqual(events, ["stop", "quiesce", "raw-local-dispose", "attention-dispose"], "retry may not dispose retired resources again");
});


for (const transition of [
  { label: "enable", previousGate: false, nextGate: true },
  { label: "disable", previousGate: true, nextGate: false },
] as const) {
  test(`DEC339 Step 5 F-01 gate ${transition.label} plus exclusions preserves reconciliation and invalidation before reinitialize`, async () => {
    const h = await harness();
    const previous: BrainSyncSettings = {
      ...h.current(),
      verifiedInventoryPlanningEnabled: transition.previousGate,
      userExclusionPatterns: [...h.current().userExclusionPatterns],
      scopeReconcileRequired: false,
    };
    const next: BrainSyncSettings = {
      ...previous,
      verifiedInventoryPlanningEnabled: transition.nextGate,
      userExclusionPatterns: [...previous.userExclusionPatterns, "combined-scope/**"],
    };
    await h.host.mutateSettings(() => next);

    const events: string[] = [];
    Object.assign(h.runtime as unknown as RuntimeInternals, {
      controller: { noteChangeDuringRun: () => events.push("controller-change") },
      localInventory: { invalidateForScopeChange: async () => { events.push("local-invalidate"); } },
      initialize: async () => { events.push("initialize"); },
    });

    await h.runtime.applySettingsChange(previous, next);

    assert.equal(h.current().verifiedInventoryPlanningEnabled, transition.nextGate);
    assert.equal(h.current().scopeReconcileRequired, true);
    assert.ok(h.current().userExclusionPatterns.includes("combined-scope/**"));
    assert.deepEqual(events, ["local-invalidate", "controller-change", "initialize"]);
  });
}

for (const transition of [
  { label: "enable", previousGate: false, nextGate: true },
  { label: "disable", previousGate: true, nextGate: false },
] as const) {
  test(`DEC339 Step 5 F-01 gate ${transition.label} plus sync-plan-errors relocation journals and commits before reinitialize`, async () => {
    const h = await harness();
    const previous: BrainSyncSettings = {
      ...h.current(),
      verifiedInventoryPlanningEnabled: transition.previousGate,
      syncPlanErrorsDirectory: "",
      managedSyncPlanErrorsExclusion: "sync-plan-errors.csv",
      syncPlanErrorsRelocation: null,
      userExclusionPatterns: [
        ...h.current().userExclusionPatterns.filter(value => value !== "sync-plan-errors.csv"),
        "sync-plan-errors.csv",
      ],
    };
    await h.host.mutateSettings(() => previous);
    const next: BrainSyncSettings = {
      ...previous,
      verifiedInventoryPlanningEnabled: transition.nextGate,
      syncPlanErrorsDirectory: "ops",
    };

    const events: string[] = [];
    Object.assign(h.runtime as unknown as RuntimeInternals, {
      attentionPersistence: {
        relocate: async (nextPath: string, commitActiveLocation: () => Promise<void>) => {
          events.push("relocate:" + nextPath);
          const duringJournal = h.current();
          assert.equal(duringJournal.verifiedInventoryPlanningEnabled, transition.nextGate);
          assert.deepEqual(duringJournal.syncPlanErrorsRelocation, {
            sourcePath: "sync-plan-errors.csv",
            destinationPath: "ops/sync-plan-errors.csv",
          });
          await commitActiveLocation();
          events.push("relocate-committed");
        },
      },
      initialize: async () => { events.push("initialize"); },
    });

    await h.runtime.applySettingsChange(previous, next);

    assert.equal(h.current().verifiedInventoryPlanningEnabled, transition.nextGate);
    assert.equal(h.current().syncPlanErrorsDirectory, "ops");
    assert.equal(h.current().managedSyncPlanErrorsExclusion, "ops/sync-plan-errors.csv");
    assert.equal(h.current().syncPlanErrorsRelocation, null);
    assert.ok(h.current().userExclusionPatterns.includes("ops/sync-plan-errors.csv"));
    assert.ok(!h.current().userExclusionPatterns.includes("sync-plan-errors.csv"));
    assert.deepEqual(events, ["relocate:ops/sync-plan-errors.csv", "relocate-committed", "initialize"]);
  });
}

test("DEC367 runtime waits for exact paired schema, blocks on failed migration, retries and explicitly rolls back", async () => {
  const h = await harness();
  await h.host.mutateSettings(latest => ({ ...latest, verifiedInventoryPlanningEnabled: true }));
  const originalIndexedDb = globalThis.indexedDB;
  const opens: { name: string; version: number | undefined }[] = [];
  const stores = new Set(["sync-state", "inventory-control", "inventory-generations",
    "inventory-stage", "inventory-local", "inventory-coverage", "inventory-entities"]);
  let blocked = true;
  let closed = 0;
  let disposed = 0;
  const factory = {
    open: (name: string, version?: number) => {
      opens.push({ name, version });
      const request: { result: unknown; onblocked?: () => void; onsuccess?: () => void } = {
        result: { version: 2, objectStoreNames: { contains: (store: string) => stores.has(store) },
          close: () => { closed++; } },
      };
      queueMicrotask(() => {
        if (blocked) request.onblocked?.();
        else request.onsuccess?.();
      });
      return request;
    },
  } as unknown as IDBFactory;
  Object.defineProperty(globalThis, "indexedDB", { value: factory, configurable: true, writable: true });
  const internals = h.runtime as unknown as RuntimeInternals;
  Object.assign(internals, { createLocalAdapter: async () => localFixture(() => { disposed++; }) });
  try {
    await assert.rejects(h.runtime.initialize(), /inventory-indexeddb-upgrade-blocked/);
    assert.equal(h.runtime.productController(), undefined);
    assert.equal(internals.scheduler, undefined);
    assert.equal(internals.localInventory, undefined);
    assert.equal(h.current().verifiedInventoryPlanningEnabled, true, "failed activation must not silently fall back");
    assert.equal(h.current().remoteRootId, h.original.remoteRootId);
    assert.equal(disposed, 1, "failed activation disposes candidate resources");
    assert.deepEqual(opens, [{ name: pairingStorageKey("brain-google-drive-sync", h.current()), version: 2 }]);
    blocked = false;
    await h.runtime.initialize();
    const active = h.runtime.productController();
    assert.ok(active, "successful schema establishment permits controller publication");
    assert.ok(internals.localInventory, "enabled runtime owns the advisory inventory coordinator");
    assert.ok(internals.scheduler);
    assert.equal(closed, 1);
    assert.equal(opens.length, 2);
    const previous = h.current();
    const disabled = await h.host.mutateSettings(latest => ({ ...latest, verifiedInventoryPlanningEnabled: false }));
    await h.runtime.applySettingsChange(previous, disabled);
    assert.ok(h.runtime.productController());
    assert.notEqual(h.runtime.productController(), active);
    assert.equal(internals.localInventory, undefined);
    assert.equal(opens.length, 2, "rollback does not open or downgrade inventory schema");
    assert.equal(h.current().pairingStateNamespace, h.original.pairingStateNamespace);
  } finally {
    await h.runtime.disposeProduct();
    Object.defineProperty(globalThis, "indexedDB", { value: originalIndexedDb, configurable: true, writable: true });
  }
});

test("DEC367 an initializer suspended before schema selection cannot publish a stale gate", async () => {
  const h = await harness();
  const originalIndexedDb = globalThis.indexedDB;
  Object.defineProperty(globalThis, "indexedDB", { value: {} as IDBFactory, configurable: true, writable: true });
  const adapterGate = gate();
  let entered!: () => void;
  const adapterEntered = new Promise<void>(resolve => { entered = resolve; });
  let disposed = 0;
  Object.assign(h.runtime as unknown as RuntimeInternals, {
    createLocalAdapter: async () => {
      entered();
      await adapterGate.promise;
      return localFixture(() => { disposed++; });
    },
  });
  try {
    const initializing = h.runtime.initialize();
    await waitForEntry(adapterEntered, initializing);
    // Persist a new policy before the settings change callback can reinitialize.
    await h.host.mutateSettings(latest => ({ ...latest, verifiedInventoryPlanningEnabled: true }));
    adapterGate.release();
    await assert.rejects(initializing, /initialization authority changed/);
    assert.equal(h.runtime.productController(), undefined);
    assert.equal(disposed, 1);
  } finally {
    adapterGate.release();
    await h.runtime.disposeProduct();
    Object.defineProperty(globalThis, "indexedDB", { value: originalIndexedDb, configurable: true, writable: true });
  }
});
