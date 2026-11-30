import { Notice, Platform, requestUrl, type App, type Plugin } from "obsidian";
import type { DeviceIdentity, DriveSignal, LocalVaultPort, ManagedRemoteIdentity, ProtocolVersion, RemoteObjectId, StateLoadContext, VaultIdentity } from "../contracts";
import { contractId, inventoryContinuityFingerprint } from "../contracts";
import { DeterministicSynchronizationPlanner } from "../core/planner";
import { ProductionSynchronizationPlanner } from "../core/production-planner";
import { ThreeWayConflictResolver } from "../core/conflict-resolver";
import { renderDiagnosticBundle, type DiagnosticBundleBuildIdentity } from "../diagnostics/diagnostic-bundle";
import type { DiagnosticLogger } from "../diagnostics/diagnostic-logger";
import { instrumentAuthorizationBrowserLauncher } from "../diagnostics/oauth-diagnostics";
import { GOOGLE_OAUTH_CLIENT_SECRET_ID, type OAuthCallbackInput, type OAuthCompletion } from "../drive/auth";
import { createObsidianGoogleDriveBoundary } from "../drive/runtime";
import { beginGoogleAuthorization, openAuthorizationInSystemBrowser, type AuthorizationBrowserLauncher } from "../drive/oauth-return";
import { ObsidianLocalVaultAdapter } from "../local/obsidian-local-vault";
import { MobileVaultAccessBoundary } from "../local/mobile-vault-access-boundary";
import { IndexedDbInventoryAwareStateByteStorage } from "../state/indexeddb-inventory-authority-storage";
import { establishInventorySchemaForPairing, IndexedDbInventoryObservationStore } from "../state/indexeddb-inventory-storage";
import { VerifiedLocalInventoryCoordinator } from "../state/verified-local-inventory";
import { VerifiedInventoryBaselineCoordinator } from "../state/verified-inventory-integration";
import { PersistentSynchronizationStateStore } from "../state/persistent-state-store";
import { generateDeviceIdentity } from "../state/state-policy";
import { BoundedAuditHistory } from "./audit-history";
import { CanonicalEvidenceLocalVault } from "./canonical-local-vault";
import { MeaningfulNotificationFilter } from "./notification-policy";
import { ProductPathScope, ScopedLocalVault } from "./path-scope";
import { ScopedLocalTransactionalMutationPort, SynchronizationStateAuthorityAdapter } from "./synchronization-adapters";
import { ProductController } from "./product-controller";
import { ProductSynchronizationExecutor } from "./production-executor";
import { InventoryBackedSnapshotAssembler } from "./inventory-backed-snapshot-assembler";
import { buildInventoryPlanningBoundary, selectPlanningAssembler } from "./inventory-planning-cutover";
import { ProductSnapshotAssembler } from "./snapshot-assembler";
import { ProductSyncScheduler } from "./scheduler";
import { WebLocksRunLeasePort } from "./web-lock-run-lease";
import { automaticNetworkDecision } from "./network-policy";
import { assertNewPairingAllowed, pairingStorageKey, type BrainSyncSettings, type PluginDataRepository } from "./plugin-data";
import { IndexedDbTextVersionPersistence, ProductTextVersionStore } from "./text-version-store";
import { SyncAttentionLedger, type SyncAttentionRecord } from "./sync-attention-ledger";
import { SyncPlanErrorsCsvPersistence, syncPlanErrorsOperationalPaths } from "./sync-plan-errors-csv";
import { directoryForSyncPlanErrorsPath, resolveSyncPlanErrorsPath, userExclusionsWithoutManaged, withManagedSyncPlanErrorsExclusion, type SyncPlanErrorsRelocationJournal } from "./sync-plan-errors-path";

const PROTOCOL_VERSION = contractId<"ProtocolVersion">("1") as ProtocolVersion;
const NOOP_DIAGNOSTICS = {
  trace: () => undefined,
  debug: () => undefined,
  info: () => undefined,
  error: () => undefined,
  failure: () => undefined,
} as unknown as DiagnosticLogger;
function driveSignalMessage(signal: DriveSignal): string { return "detail" in signal && signal.detail ? signal.detail : signal.kind; }
function exclusionsEqual(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export interface ProductRuntimeHost {
  readonly app: App;
  readonly plugin: Plugin;
  readonly diagnostics?: DiagnosticLogger;
  settings(): BrainSyncSettings;
  data: PluginDataRepository;
  mutateSettings(update: (latest: BrainSyncSettings) => BrainSyncSettings): Promise<BrainSyncSettings>;
  notify(message: string): void;
}

export class ProductRuntime {
  private local?: LocalVaultPort;
  private rawLocalDisposable?: () => void;
  private boundary?: ReturnType<typeof createObsidianGoogleDriveBoundary>;
  private state?: PersistentSynchronizationStateStore;
  private controller?: ProductController;
  private scheduler?: ProductSyncScheduler;
  private audit?: BoundedAuditHistory;
  private attention?: SyncAttentionLedger;
  private attentionPersistence?: SyncPlanErrorsCsvPersistence;
  private readonly operationalExclusions = new Set<string>();
  private unsubscribeSurface?: () => void;
  private localInventory?: VerifiedLocalInventoryCoordinator;
  private unsubscribeLocalInventory?: () => void;
  private readonly notifications = new MeaningfulNotificationFilter();
  // Invalidates every suspended initialization after deauthorization/disposal.
  private runtimeGeneration = 0;
  // Only one initialize/deauthorization transition may own and publish runtime
  // resources at a time. Failures must not poison later lifecycle requests.
  private lifecycleTail: Promise<void> = Promise.resolve();
  private serializeLifecycle<T>(operation: () => Promise<T>): Promise<T> {
    const pending = this.lifecycleTail.then(operation, operation);
    this.lifecycleTail = pending.then(() => undefined, () => undefined);
    return pending;
  }
  // Retain token sessions until revocation, including sessions with in-flight exchanges.
  private readonly oauthSessions = new Set<ReturnType<typeof createObsidianGoogleDriveBoundary>["oauth"]>();

  constructor(private readonly host: ProductRuntimeHost) {}
  productController(): ProductController | undefined { return this.controller; }
  googleBoundary(): ReturnType<typeof createObsidianGoogleDriveBoundary> | undefined { return this.boundary; }

  initialize(): Promise<void> {
    const generation = ++this.runtimeGeneration;
    const opening = this.host.settings();
    return this.serializeLifecycle(async () => {
      if (generation !== this.runtimeGeneration) throw new Error("Runtime initialization was retired.");
      this.assertInitializationPairing(this.host.settings(), opening);
      await this.initializeOwned(generation, opening);
    });
  }

  private async initializeOwned(generation: number, opening: BrainSyncSettings): Promise<void> {
    const assertActive = () => {
      if (generation !== this.runtimeGeneration) throw new Error("Runtime initialization was retired.");
      this.assertInitializationPairing(this.host.settings(), opening);
    };
    const assertLatestActive = (latest: BrainSyncSettings) => {
      if (generation !== this.runtimeGeneration) throw new Error("Runtime initialization was retired.");
      this.assertInitializationPairing(latest, opening);
    };
    const diagnostics = this.host.diagnostics ?? NOOP_DIAGNOSTICS;
    diagnostics.trace("runtime", "initialize-enter", { stage: "runtime-initialize" });
    let settings = this.host.settings();
    diagnostics.debug("runtime", "initialize-context", {
      operation: "initialize",
      clientIdConfigured: Boolean(settings.oauthClientId),
      redirectUriConfigured: Boolean(settings.oauthRedirectUri),
      clientSecretConfigured: Boolean(this.host.app.secretStorage.getSecret(GOOGLE_OAUTH_CLIENT_SECRET_ID)),
      deviceIdentityPresent: Boolean(settings.deviceIdentity),
      vaultIdentityPresent: Boolean(settings.vaultIdentity),
      remoteRootPresent: Boolean(settings.remoteRootId),
    });
    await this.disposeProduct(false);
    assertActive();
    diagnostics.trace("runtime", "initialize-dispose-complete", { stage: "dispose-previous-runtime" });
    if (!settings.deviceIdentity) {
      diagnostics.trace("runtime", "device-identity-generation-start", { stage: "device-identity" });
      const generated = generateDeviceIdentity();
      await this.host.mutateSettings(latest => {
        assertLatestActive(latest);
        return latest.deviceIdentity ? latest : { ...latest, deviceIdentity: String(generated) };
      });
      assertActive();
      settings = this.host.settings();
      diagnostics.trace("runtime", "device-identity-generation-complete", { stage: "device-identity", deviceIdentityPresent: true });
    } else {
      diagnostics.trace("runtime", "device-identity-ready", { stage: "device-identity", deviceIdentityPresent: true });
    }
    const reconciled = withManagedSyncPlanErrorsExclusion(this.host.settings());
    if (
      reconciled.syncPlanErrorsDirectory !== this.host.settings().syncPlanErrorsDirectory ||
      reconciled.managedSyncPlanErrorsExclusion !== this.host.settings().managedSyncPlanErrorsExclusion ||
      !exclusionsEqual(reconciled.userExclusionPatterns, this.host.settings().userExclusionPatterns)
    ) await this.host.mutateSettings(latest => {
      assertLatestActive(latest);
      return withManagedSyncPlanErrorsExclusion(latest);
    });
    assertActive();
    let current = this.host.settings();
    const errorsPath = resolveSyncPlanErrorsPath(current.syncPlanErrorsDirectory).path;
    const pendingRelocation = current.syncPlanErrorsRelocation;
    this.operationalExclusions.clear();
    this.protectSyncPlanErrorsPath(errorsPath);
    if (pendingRelocation) {
      this.protectSyncPlanErrorsPath(pendingRelocation.sourcePath);
      this.protectSyncPlanErrorsPath(pendingRelocation.destinationPath);
    }
    this.attentionPersistence = new SyncPlanErrorsCsvPersistence(this.host.app, errorsPath, error => {
      void error;
      diagnostics.error("sync.controller", "sync-plan-errors-csv-recreation-failed", { stage: "attention-ledger", classification: "attention-ledger-persistence-failure", result: "failed" });
      this.host.notify("BRAIN sync plan errors file could not be recreated; safe synchronization may continue, but attention persistence needs review.");
    });
    try {
      const legacy = await this.host.data.loadSyncAttention();
      assertActive();
      const initialized = pendingRelocation
        ? await this.attentionPersistence.initializePendingRelocation(pendingRelocation, errorsPath, legacy)
        : await this.attentionPersistence.initialize(legacy);
      assertActive();
      if (initialized.migratedLegacyRecords) {
        await this.host.data.saveSyncAttention([]);
        assertActive();
      }
      if (pendingRelocation) {
        await this.recoverSyncPlanErrorsRelocation(pendingRelocation, errorsPath);
        assertActive();
        current = this.host.settings();
      }
    } catch (error) {
      // A retired initializer must not continue into a new pairing or OAuth runtime.
      assertActive();
      void error;
      diagnostics.error("sync.controller", "sync-plan-errors-csv-initialization-failed", { stage: "attention-ledger", classification: "attention-ledger-persistence-failure", result: "failed" });
      this.host.notify("BRAIN sync plan errors file is unavailable; safe synchronization may continue, but attention persistence needs review.");
    }
    this.attention = new SyncAttentionLedger(this.attentionPersistence);
    if (!current.oauthClientId || !current.oauthRedirectUri) {
      diagnostics.debug("runtime", "initialize-deferred", { reason: "oauth-configuration-incomplete", runtimeInitialized: false });
      diagnostics.trace("runtime", "initialize-exit", { result: "oauth-configuration-incomplete" });
      return;
    }

    diagnostics.trace("runtime", "oauth-boundary-create-enter", { stage: "oauth-boundary" });
    this.boundary = createObsidianGoogleDriveBoundary({
      oauth: {
        clientId: current.oauthClientId,
        redirectUri: current.oauthRedirectUri,
        clientSecretStorageKey: GOOGLE_OAUTH_CLIENT_SECRET_ID,
      },
      secretStorage: this.host.app.secretStorage,
      requestUrl,
      diagnostics: this.host.diagnostics,
      managedRemoteIdentity: () => current.remoteRootId && current.vaultIdentity
        ? {
          rootId: contractId<"RemoteObjectId">(current.remoteRootId) as RemoteObjectId,
          vaultIdentity: contractId<"VaultIdentity">(current.vaultIdentity) as VaultIdentity,
          protocolVersion: PROTOCOL_VERSION,
        }
        : undefined,
    });
    this.boundary.oauth.setDiagnosticLogger(this.host.diagnostics);
    this.oauthSessions.add(this.boundary.oauth);
    diagnostics.trace("runtime", "oauth-boundary-create-exit", { stage: "oauth-boundary", runtimeInitialized: true });
    if (!current.vaultIdentity || !current.remoteRootId) {
      diagnostics.info("runtime", "runtime-initialized", { result: "oauth-ready" });
      diagnostics.trace("runtime", "initialize-exit", { result: "oauth-ready" });
      return;
    }

    diagnostics.trace("runtime", "local-adapter-create-enter", { stage: "local-adapter" });
    const rawLocal = await this.createLocalAdapter();
    try { assertActive(); } catch (error) {
      (rawLocal as LocalVaultPort & { dispose?: () => void }).dispose?.();
      throw error;
    }
    diagnostics.trace("runtime", "local-adapter-create-exit", { stage: "local-adapter", result: Platform.isDesktopApp ? "desktop-adapter" : "mobile-adapter" });
    const configurationDirectory = await rawLocal.activeConfigurationDirectory();
    try { assertActive(); } catch (error) {
      (rawLocal as LocalVaultPort & { dispose?: () => void }).dispose?.();
      throw error;
    }
    diagnostics.trace("runtime", "configuration-directory-ready", { stage: "path-scope" });
    const scope = new ProductPathScope(
      configurationDirectory,
      () => ({ userExclusionPatterns: this.host.settings().userExclusionPatterns }),
      () => this.operationalExclusions,
    );
    const scopedLocal = new ScopedLocalVault(rawLocal, scope);
    const localTransactions = new ScopedLocalTransactionalMutationPort(this.host.app.vault.adapter, rawLocal, scope);
    const canonicalLocal = new CanonicalEvidenceLocalVault(scopedLocal, {}, localTransactions);
    this.local = canonicalLocal;
    // Keep ownership of the underlying adapter; the scoped/canonical wrappers
    // intentionally do not expose the adapter's optional disposal method.
    this.rawLocalDisposable = () => (rawLocal as LocalVaultPort & { dispose?: () => void }).dispose?.();

    const vaultIdentity = contractId<"VaultIdentity">(current.vaultIdentity) as VaultIdentity;
    const deviceIdentity = contractId<"DeviceIdentity">(current.deviceIdentity) as DeviceIdentity;
    const remoteRootId = contractId<"RemoteObjectId">(current.remoteRootId) as RemoteObjectId;
    const boundPairing = {
      deviceIdentity: current.deviceIdentity,
      vaultIdentity: current.vaultIdentity,
      remoteRootId: current.remoteRootId,
      pairingStateNamespace: current.pairingStateNamespace,
    };
    const stateContext: StateLoadContext = {
      expectation: current.firstSyncCompleted || current.recoveryInProgress ? "existing-pairing" : "new-installation",
      expectedVaultIdentity: vaultIdentity,
      expectedDeviceIdentity: deviceIdentity,
    };
    // DEC-367: upgrade the exact pairing's additive schema and preserve its
    // canonical authority before publishing a metadata-enabled controller.
    // Explicit legacy rollback uses the same v2-aware canonical adapter.
    const stateDatabaseName = pairingStorageKey("brain-google-drive-sync", current);
    if (current.verifiedInventoryPlanningEnabled === true) {
      const assertMigrationActive = () => {
        assertActive();
        if (this.host.settings().verifiedInventoryPlanningEnabled !== true)
          throw new Error("inventory-migration-activation-retired");
      };
      try {
        await establishInventorySchemaForPairing(stateDatabaseName, globalThis.indexedDB,
          stateContext, assertMigrationActive);
        assertMigrationActive();
      } catch (cause) {
        // No scheduler/controller has been published; retire the local adapter
        // as well as the candidate OAuth runtime on migration failure.
        await this.disposeProduct(false);
        throw cause;
      }
    }
    const durableState = new PersistentSynchronizationStateStore(
      new IndexedDbInventoryAwareStateByteStorage(stateDatabaseName),
      1,
      undefined,
      this.host.diagnostics,
    );
    this.state = new SynchronizationStateAuthorityAdapter(durableState);
    diagnostics.trace("runtime", "state-store-ready", { stage: "state-store", storeReady: true });
    const remoteIdentity = async (): Promise<ManagedRemoteIdentity> => ({ rootId: remoteRootId, vaultIdentity, protocolVersion: PROTOCOL_VERSION });
    const legacySnapshots = () => new ProductSnapshotAssembler(
      this.local!,
      this.boundary!.drive,
      this.state!,
      stateContext,
      remoteIdentity,
      path => scope.isManagedLogical(path),
      () => this.host.settings().scopeReconcileRequired,
      this.host.diagnostics,
      this.boundary!.drive,
      this.state!,
    );
    const snapshots = selectPlanningAssembler(
      current.verifiedInventoryPlanningEnabled === true,
      legacySnapshots,
      () => {
        const inventory = new IndexedDbInventoryObservationStore(
          stateDatabaseName,
          globalThis.indexedDB,
          { allowSchemaUpgrade: false },
        );
        const fenceInput = async () => {
          assertActive();
          const live = this.host.settings();
          this.assertBoundPairing(live, boundPairing);
          if (!live.verifiedInventoryPlanningEnabled)
            throw new Error("verified-inventory-planning-disabled");
          const grant = this.boundary!.oauth.inventoryGrantBinding();
          if (!grant) throw new Error("inventory-authorization-binding-unavailable");
          return {
            drive: this.boundary!.drive,
            remoteIdentity: await remoteIdentity(),
            deviceIdentity, vaultIdentity,
            scopePolicyFingerprint: inventoryContinuityFingerprint(grant, scope.inventoryScopeFingerprint()),
          };
        };
        const currentFence = async () => (await observePlanningBoundary()).fence;
        const observePlanningHorizon = async () => {
          const before = await fenceInput();
          const horizon = await this.boundary!.drive.observeInventoryPlanningHorizon();
          if (!horizon.ok) throw new Error("inventory-final-horizon-unavailable");
          const after = await fenceInput();
          if (before.scopePolicyFingerprint !== after.scopePolicyFingerprint ||
              before.remoteIdentity.rootId !== after.remoteIdentity.rootId ||
              before.drive !== after.drive)
            throw new Error("inventory-final-horizon-settings-changed");
          return { pairedAccountKey: horizon.value.pairedAccountKey,
            scopePolicyFingerprint: after.scopePolicyFingerprint, cursor: horizon.value.cursor };
        };
        const observePlanningBoundary = async () => {
          const input = await fenceInput();
          // A committed prior fence supplies only an identity query hint. The
          // current authorization and scope must match; fresh provider reads
          // independently verify each exact root/domain ID.
          const prior = await inventory.continuityRootHint();
          const hint = prior && prior.vaultIdentity === vaultIdentity &&
            prior.deviceIdentity === deviceIdentity &&
            prior.managedRootId === input.remoteIdentity.rootId &&
            prior.protocolVersion === input.remoteIdentity.protocolVersion &&
            prior.scopePolicyFingerprint === input.scopePolicyFingerprint
              ? { contentRootId: prior.contentDomainRootId, configRootId: prior.configDomainRootId }
              : undefined;
          const observed = await buildInventoryPlanningBoundary({ ...input,
            ...(hint ? { knownDomains: hint } : {}),
          });
          const after = await fenceInput();
          if (after.scopePolicyFingerprint !== input.scopePolicyFingerprint ||
              after.drive !== input.drive)
            throw new Error("inventory-planning-boundary-settings-changed");
          return observed;
        };
        const localInventory = new VerifiedLocalInventoryCoordinator(
          this.local!,
          inventory,
          path => scope.isManagedLogical(path),
        );
        this.localInventory = localInventory;
        this.unsubscribeLocalInventory = localInventory.subscribe();
        // The async refresh belongs only to this runtime/coordinator. Do not
        // hand an old pairing's fence to a newly initialized runtime.
        void currentFence()
          .then(fence => {
            assertActive();
            if (this.localInventory !== localInventory) return;
            return localInventory.refresh(fence);
          })
          .catch(() => undefined);
        return new InventoryBackedSnapshotAssembler({
          local: this.local!,
          drive: this.boundary!.drive,
          state: this.state!,
          stateContext,
          remoteIdentity,
          inventory,
          provenanceReader: this.boundary!.metadataReader,
          refresh: new VerifiedInventoryBaselineCoordinator(this.boundary!.metadataReader, inventory),
          currentFence,
          observePlanningBoundary, observePlanningHorizon,
          pathIncluded: path => scope.isManagedLogical(path),
          fullReconcileRequired: () => this.host.settings().scopeReconcileRequired,
          diagnostics: this.host.diagnostics,
          reliableChanges: this.boundary!.drive,
          authorityStore: this.state!,
        });
      },
    );
    const textVersions = new ProductTextVersionStore(
      new IndexedDbTextVersionPersistence(pairingStorageKey("brain-google-drive-sync-text", current)),
      this.local,
      this.boundary.drive,
    );
    const conflicts = new ThreeWayConflictResolver(textVersions, textVersions, deviceIdentity);
    this.audit = new BoundedAuditHistory(this.host.data, current.auditRetention);
    diagnostics.trace("runtime", "audit-store-ready", { stage: "audit-store", storeReady: true });

    let controller: ProductController;
    const executor = new ProductSynchronizationExecutor(this.local, this.boundary.drive, this.state, stateContext, () => controller.currentRunEvidence(), textVersions);
    controller = new ProductController({
      vaultIdentity,
      deviceIdentity,
      stateContext,
      stateStore: this.state,
      authorityStore: this.state,
      snapshotAssembler: snapshots,
      executor,
      conflictResolver: conflicts,
      reliableRemoteMutationPort: this.boundary.drive,
      localTransactionalMutationPort: canonicalLocal,
      remoteFolderCreateRecoveryReadPort: this.boundary.drive,
      plannerForTrigger: trigger => new ProductionSynchronizationPlanner(new DeterministicSynchronizationPlanner(conflicts, undefined, { trigger })),
      leasePort: new WebLocksRunLeasePort(),
      audit: this.audit,
      holderId: `brain-sync:${String(deviceIdentity)}:${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
      automaticExecutionAllowed: plan => {
        const live = this.host.settings();
        if (!live.firstSyncCompleted || live.recoveryInProgress) return { allowed: false, reason: "Automatic synchronization remains disabled until trustworthy synchronization state is established." };
        return automaticNetworkDecision(plan, live, Platform.isMobile);
      },
      firstSyncActive: () => {
        const live = this.host.settings();
        return !live.firstSyncCompleted && !live.recoveryInProgress;
      },
      recoveryActive: () => this.host.settings().recoveryInProgress,
      onRecoveryGateChanged: async (active, backupId) => {
        await this.host.mutateSettings(latest => {
          this.assertBoundPairing(latest, boundPairing);
          return {
            ...latest,
            recoveryInProgress: active,
            recoveryBackupId: backupId ?? (active ? latest.recoveryBackupId : ""),
            ...(active ? { startupResumeEnabled: false, localChangeEnabled: false, periodicEnabled: false } : {}),
          };
        });
        this.scheduler?.refresh();
      },
      inventoryContinuityEnabled: () => current.verifiedInventoryPlanningEnabled === true,
      readScopeReconcileGeneration: () => this.host.settings().scopeReconcileGeneration ?? 0,
      onFullReconciliationCompleted: generation => this.completeFullReconciliation(boundPairing, generation),
      onTrustedBaselineEstablished: async () => {
        await this.host.mutateSettings(latest => {
          this.assertBoundPairing(latest, boundPairing);
          return latest.firstSyncCompleted ? latest : { ...latest, firstSyncCompleted: true };
        });
        this.scheduler?.refresh();
      },
      diagnostics: this.host.diagnostics,
      attentionLedger: this.attention,
    });
    this.controller = controller;
    this.unsubscribeSurface = controller.onSurface(surface => {
      const message = this.notifications.next(surface);
      if (message) this.host.notify(message);
    });

    this.scheduler = new ProductSyncScheduler(this.local, controller, () => {
      const live = this.host.settings();
      const automaticReady = live.firstSyncCompleted && !live.recoveryInProgress;
      return {
        startupResumeEnabled: automaticReady && live.startupResumeEnabled,
        localChangeEnabled: automaticReady && live.localChangeEnabled,
        periodicEnabled: automaticReady && live.periodicEnabled,
        periodicIntervalMs: Math.max(60_000, live.periodicIntervalMinutes * 60_000),
        localDebounceMs: Math.max(250, live.localDebounceMs),
      };
    });
    this.scheduler.start();
    diagnostics.trace("runtime", "scheduler-started", { stage: "scheduler" });
    diagnostics.info("runtime", "runtime-initialized", { result: "product-ready" });
    diagnostics.trace("runtime", "initialize-exit", { result: "product-ready" });
  }

  /** In-flight initialization must retain the epoch in which it started. */
  private assertInitializationPairing(latest: BrainSyncSettings, opening: BrainSyncSettings): void {
    if (latest.vaultIdentity !== opening.vaultIdentity ||
        latest.remoteRootId !== opening.remoteRootId ||
        latest.pairingStateNamespace !== opening.pairingStateNamespace ||
        (opening.deviceIdentity && latest.deviceIdentity !== opening.deviceIdentity) ||
        (latest.verifiedInventoryPlanningEnabled === true) !== (opening.verifiedInventoryPlanningEnabled === true)) {
      throw new Error("Runtime initialization authority changed; refusing stale initialization.");
    }
  }

  /** A retired runtime must not publish completion state into a new pairing. */
  private assertBoundPairing(
    latest: BrainSyncSettings,
    expected: Pick<BrainSyncSettings, "deviceIdentity" | "vaultIdentity" | "remoteRootId" | "pairingStateNamespace">,
  ): void {
    if (latest.deviceIdentity !== expected.deviceIdentity ||
        latest.vaultIdentity !== expected.vaultIdentity ||
        latest.remoteRootId !== expected.remoteRootId ||
        latest.pairingStateNamespace !== expected.pairingStateNamespace) {
      throw new Error("Runtime completion belongs to a different pairing; refusing settings mutation.");
    }
  }

  /** The run completion marker must never replay a stale full-settings snapshot. */
  private async completeFullReconciliation(
    expected: Pick<BrainSyncSettings, "deviceIdentity" | "vaultIdentity" | "remoteRootId" | "pairingStateNamespace">,
    observedGeneration = this.host.settings().scopeReconcileGeneration ?? 0,
  ): Promise<void> {
    await this.host.mutateSettings(latest => {
      this.assertBoundPairing(latest, expected);
      // A policy edit after snapshot acquisition requires another complete
      // reconciliation; never clear its marker using an older run's receipt.
      return (latest.scopeReconcileGeneration ?? 0) === observedGeneration
        ? { ...latest, scopeReconcileRequired: false }
        : latest;
    });
  }

  async applySettingsChange(previous: BrainSyncSettings, next: BrainSyncSettings): Promise<void> {
    const previousInventoryPlanningEnabled = previous.verifiedInventoryPlanningEnabled === true;
    const nextInventoryPlanningEnabled = next.verifiedInventoryPlanningEnabled === true;
    const inventoryPlanningGateChanged = previousInventoryPlanningEnabled !== nextInventoryPlanningEnabled;
    if (previous.auditRetention !== next.auditRetention) await this.audit?.setLimit(next.auditRetention);
    if (previous.periodicEnabled !== next.periodicEnabled || previous.periodicIntervalMinutes !== next.periodicIntervalMinutes || previous.firstSyncCompleted !== next.firstSyncCompleted || previous.recoveryInProgress !== next.recoveryInProgress) this.scheduler?.refresh();
    if (previous.syncPlanErrorsDirectory !== next.syncPlanErrorsDirectory) {
      if (previous.syncPlanErrorsRelocation) {
        throw new Error("A prior sync plan errors relocation is pending restart recovery.");
      }
      const priorPath = resolveSyncPlanErrorsPath(previous.syncPlanErrorsDirectory).path;
      const nextPath = resolveSyncPlanErrorsPath(next.syncPlanErrorsDirectory).path;
      const relocation: SyncPlanErrorsRelocationJournal = { sourcePath: priorPath, destinationPath: nextPath };
      this.protectSyncPlanErrorsPath(priorPath);
      this.protectSyncPlanErrorsPath(nextPath);
      try {
        if (!this.attentionPersistence) throw new Error("Sync plan errors persistence is unavailable for relocation.");
        await this.host.mutateSettings(latest => {
          if (latest.syncPlanErrorsRelocation || latest.syncPlanErrorsDirectory !== previous.syncPlanErrorsDirectory) {
            throw new Error("Sync plan errors relocation state changed before journaling.");
          }
          return withManagedSyncPlanErrorsExclusion({
            ...latest,
            ...(inventoryPlanningGateChanged
              ? { verifiedInventoryPlanningEnabled: nextInventoryPlanningEnabled }
              : {}),
            syncPlanErrorsDirectory: previous.syncPlanErrorsDirectory,
            managedSyncPlanErrorsExclusion: priorPath,
            syncPlanErrorsRelocation: relocation,
          }, previous.syncPlanErrorsDirectory);
        });
        await this.attentionPersistence.relocate(nextPath, async () => {
          await this.host.mutateSettings(latest => {
            if (latest.syncPlanErrorsRelocation?.sourcePath !== relocation.sourcePath ||
                latest.syncPlanErrorsRelocation?.destinationPath !== relocation.destinationPath) {
              throw new Error("Sync plan errors relocation journal changed before transition.");
            }
            return withManagedSyncPlanErrorsExclusion({
              ...latest,
              syncPlanErrorsDirectory: next.syncPlanErrorsDirectory,
              managedSyncPlanErrorsExclusion: nextPath,
              syncPlanErrorsRelocation: relocation,
            }, next.syncPlanErrorsDirectory);
          });
        });
        await this.finalizeSyncPlanErrorsRelocation(relocation);
      } catch (error) {
        this.host.diagnostics?.error("sync.controller", "sync-plan-errors-csv-relocation-failed", { stage: "attention-ledger", classification: "attention-ledger-persistence-failure", result: "failed" });
        this.host.notify("BRAIN sync plan errors file could not be moved; the durable relocation journal keeps both locations excluded for restart recovery.");
        throw error;
      }
    }
    if (!exclusionsEqual(userExclusionsWithoutManaged(previous), userExclusionsWithoutManaged(next))) {
      await this.host.mutateSettings(latest => ({ ...latest, scopeReconcileRequired: true }));
      try { await this.localInventory?.invalidateForScopeChange(); }
      catch {
        this.host.diagnostics?.error("runtime", "local-inventory-scope-invalidation-failed", {
          stage: "inventory-local-hints", classification: "advisory-inventory-invalidation-failure", result: "failed",
        });
      }
      this.controller?.noteChangeDuringRun();
    }
    // Reinitialize only after every co-occurring settings transition has
    // completed. This preserves scope/relocation safety and publishes the gate
    // change to runtime composition exactly once.
    if (inventoryPlanningGateChanged) await this.initialize();
  }

  async exportDiagnosticStateText(): Promise<string> {
    if (!this.state) return JSON.stringify({ status: "unavailable", reason: "synchronization state is not initialized" });
    return new TextDecoder().decode(await this.state.exportDiagnosticState());
  }

  async exportDiagnosticBundleText(identity: DiagnosticBundleBuildIdentity, generatedAt = new Date()): Promise<string> {
    const diagnostics = this.host.diagnostics;
    if (!diagnostics) throw new Error("diagnostic logger is unavailable");
    const authorityLoad = this.state ? await this.state.loadAuthority() : { status: "unavailable" as const };
    const audit = this.audit ? await this.audit.read() : await this.host.data.load();
    const attention = this.attention ? await this.attention.all() : [];
    return renderDiagnosticBundle({
      identity,
      generatedAt,
      settings: this.host.settings(),
      readiness: {
        productControllerReady: Boolean(this.controller),
        stateAuthorityReady: Boolean(this.state),
        auditHistoryReady: true,
        attentionLedgerReady: Boolean(this.attention),
      },
      authorityLoad,
      audit,
      attention,
      diagnostics,
    });
  }

  async readSyncAttention(): Promise<readonly SyncAttentionRecord[]> { return this.attention?.current() ?? []; }
  async exportSyncAttentionCsv(): Promise<string> {
    if (!this.attention) throw new Error("synchronization attention ledger is unavailable");
    return this.attention.renderCsv();
  }

  private protectSyncPlanErrorsPath(path: string): void {
    for (const candidate of syncPlanErrorsOperationalPaths(path)) this.operationalExclusions.add(candidate);
  }

  private unprotectSyncPlanErrorsPath(path: string): void {
    for (const candidate of syncPlanErrorsOperationalPaths(path)) this.operationalExclusions.delete(candidate);
  }

  private async recoverSyncPlanErrorsRelocation(relocation: SyncPlanErrorsRelocationJournal, activePath: string): Promise<void> {
    if (!this.attentionPersistence) throw new Error("Sync plan errors persistence is unavailable for relocation recovery.");
    if (activePath === relocation.sourcePath) {
      await this.attentionPersistence.relocate(relocation.destinationPath, async () => {
        const destinationDirectory = directoryForSyncPlanErrorsPath(relocation.destinationPath);
        await this.host.mutateSettings(latest => {
          if (latest.syncPlanErrorsRelocation?.sourcePath !== relocation.sourcePath ||
              latest.syncPlanErrorsRelocation?.destinationPath !== relocation.destinationPath) {
            throw new Error("Sync plan errors relocation journal changed during recovery.");
          }
          return withManagedSyncPlanErrorsExclusion({
            ...latest,
            syncPlanErrorsDirectory: destinationDirectory,
            managedSyncPlanErrorsExclusion: relocation.destinationPath,
            syncPlanErrorsRelocation: relocation,
          }, destinationDirectory);
        });
      });
    } else if (activePath === relocation.destinationPath) {
      await this.attentionPersistence.cleanupRelocationSource(relocation.sourcePath);
    } else {
      throw new Error("Sync plan errors relocation journal does not match the configured active location.");
    }
    await this.finalizeSyncPlanErrorsRelocation(relocation);
  }

  private async finalizeSyncPlanErrorsRelocation(relocation: SyncPlanErrorsRelocationJournal): Promise<void> {
    const destinationDirectory = directoryForSyncPlanErrorsPath(relocation.destinationPath);
    await this.host.mutateSettings(latest => {
      if (resolveSyncPlanErrorsPath(latest.syncPlanErrorsDirectory).path !== relocation.destinationPath ||
          latest.syncPlanErrorsRelocation?.sourcePath !== relocation.sourcePath ||
          latest.syncPlanErrorsRelocation?.destinationPath !== relocation.destinationPath) {
        throw new Error("Sync plan errors destination or journal changed before finalization.");
      }
      return withManagedSyncPlanErrorsExclusion({
        ...latest,
        syncPlanErrorsDirectory: destinationDirectory,
        managedSyncPlanErrorsExclusion: relocation.destinationPath,
        syncPlanErrorsRelocation: null,
        userExclusionPatterns: latest.userExclusionPatterns.filter(pattern => pattern !== relocation.sourcePath),
      }, destinationDirectory);
    });
    this.unprotectSyncPlanErrorsPath(relocation.sourcePath);
    this.protectSyncPlanErrorsPath(relocation.destinationPath);
  }

  async completeGoogleAuthorization(input: OAuthCallbackInput): Promise<OAuthCompletion> {
    const diagnostics = this.host.diagnostics ?? NOOP_DIAGNOSTICS;
    diagnostics.trace("oauth.callback", "runtime-callback-enter", { stage: "callback-processing" });
    const oauth = this.boundary?.oauth;
    if (!oauth) {
      diagnostics.error("oauth.callback", "runtime-callback-unavailable", {
        operation: "complete-authorization",
        stage: "callback-processing",
        classification: "missing-oauth-runtime",
        retryable: true,
        recoveryIntended: true,
        runtimeInitialized: false,
      });
      return { ok: false, reason: "missing-transaction" };
    }
    const result = await oauth.completeAuthorization(input);
    diagnostics.trace("oauth.callback", "runtime-callback-exit", { stage: "callback-processing", result: result.ok ? "completed" : result.reason });
    return result;
  }

  async authenticate(browser: AuthorizationBrowserLauncher = { openExternal: openAuthorizationInSystemBrowser }): Promise<void> {
    const diagnostics = this.host.diagnostics ?? NOOP_DIAGNOSTICS;
    diagnostics.trace("oauth.runtime", "runtime-authenticate-enter", { stage: "runtime-authenticate" });
    const boundary = this.boundary;
    if (!boundary) {
      const error = new Error("Configure OAuth client ID and redirect URI first.");
      diagnostics.failure("oauth.runtime", "runtime-authenticate-failed", error, {
        operation: "authenticate",
        stage: "precondition",
        classification: "oauth-runtime-unavailable",
        retryable: true,
        recoveryIntended: true,
        runtimeInitialized: false,
      });
      throw error;
    }
    const mobile = Platform.isMobileApp;
    diagnostics.debug("oauth.runtime", "authentication-context", {
      operation: "authenticate",
      runtimeInitialized: true,
      clientIdConfigured: Boolean(boundary.oauth.config.clientId),
      redirectUriConfigured: Boolean(boundary.oauth.config.redirectUri),
      clientSecretConfigured: Boolean(this.host.app.secretStorage.getSecret(GOOGLE_OAUTH_CLIENT_SECRET_ID)),
      callbackRegistrationActive: true,
      browserApiPresent: typeof globalThis.open === "function",
      launcher: mobile ? "external-browser" : "system-browser",
      target: mobile ? "_external" : "_blank",
      transactionPrepared: false,
      scopeExact: true,
    });
    const instrumentedBrowser = instrumentAuthorizationBrowserLauncher(diagnostics, browser, {
      target: mobile ? "_external" : "_blank",
      launcher: mobile ? "external-browser" : "system-browser",
      browserApiPresent: typeof globalThis.open === "function",
    });
    await beginGoogleAuthorization(boundary.oauth, instrumentedBrowser);
    diagnostics.trace("oauth.runtime", "runtime-authenticate-exit", { stage: "runtime-authenticate", result: "authorization-launch-call-returned" });
  }

  async createManagedRemote(): Promise<ManagedRemoteIdentity> {
    let settings = this.host.settings();
    assertNewPairingAllowed(settings);
    const boundary = this.boundary;
    if (!boundary) throw new Error("Configure and authenticate Google OAuth first.");
    let vaultIdentity = settings.vaultIdentity;
    if (!vaultIdentity) {
      const proposedVaultIdentity = `vault:${globalThis.crypto.randomUUID()}`;
      const initialAuthority = settings;
      settings = await this.host.mutateSettings(latest => {
        this.assertBoundPairing(latest, initialAuthority);
        assertNewPairingAllowed(latest);
        return latest.vaultIdentity ? latest : { ...latest, vaultIdentity: proposedVaultIdentity };
      });
      vaultIdentity = settings.vaultIdentity;
    }
    // Capture the complete authority epoch BEFORE asynchronous Drive work. An
    // unpaired state after deauthorization is not equivalent to the prior epoch.
    const initiatingAuthority = settings;
    const result = await boundary.drive.createManagedRoot(contractId<"VaultIdentity">(vaultIdentity) as VaultIdentity, PROTOCOL_VERSION);
    if (!result.ok) throw new Error(driveSignalMessage(result.signal));
    if (String(result.value.vaultIdentity) !== vaultIdentity) {
      throw new Error("Created remote returned a different vault identity; refusing pairing.");
    }
    const committed = await this.host.mutateSettings(latest => {
      this.assertBoundPairing(latest, initiatingAuthority);
      assertNewPairingAllowed(latest);
      return {
        ...latest, remoteRootId: String(result.value.rootId), vaultIdentity: String(result.value.vaultIdentity),
        pairingStateNamespace: `pairing-${globalThis.crypto.randomUUID()}`,
        firstSyncCompleted: false, recoveryInProgress: false, recoveryBackupId: "", scopeReconcileRequired: false,
        startupResumeEnabled: false, localChangeEnabled: false, periodicEnabled: false,
      };
    });
    await this.initialize();
    this.assertBoundPairing(this.host.settings(), committed);
    return result.value;
  }

  async pairManagedRemote(proposedRemoteRootId: string): Promise<ManagedRemoteIdentity> {
    const settings = this.host.settings();
    assertNewPairingAllowed(settings);
    const boundary = this.boundary;
    if (!boundary) throw new Error("Configure and authenticate Google OAuth first.");
    const proposed = proposedRemoteRootId.trim();
    if (!settings.vaultIdentity.trim() || !proposed) throw new Error("Enter the expected BRAIN vault identity and stable Drive remote root ID.");
    const expected = contractId<"VaultIdentity">(settings.vaultIdentity) as VaultIdentity;
    const root = contractId<"RemoteObjectId">(proposed) as RemoteObjectId;
    const result = await boundary.drive.pairManagedRoot(root, expected);
    if (!result.ok) throw new Error(driveSignalMessage(result.signal));
    if (result.value.status !== "valid") throw new Error(`Pairing refused: ${result.value.status}`);
    // Full preflight identity must survive the asynchronous Drive validation.
    const validatedIdentity = result.value.identity;
    if (String(validatedIdentity.vaultIdentity) !== settings.vaultIdentity ||
        String(validatedIdentity.rootId) !== proposed) {
      throw new Error("Validated remote identity differs from the requested pairing.");
    }
    const committed = await this.host.mutateSettings(latest => {
      this.assertBoundPairing(latest, settings);
      assertNewPairingAllowed(latest);
      return { ...latest, remoteRootId: String(validatedIdentity.rootId), pairingStateNamespace: `pairing-${globalThis.crypto.randomUUID()}`, firstSyncCompleted: false, recoveryInProgress: false, recoveryBackupId: "", scopeReconcileRequired: false, startupResumeEnabled: false, localChangeEnabled: false, periodicEnabled: false };
    });
    await this.initialize();
    this.assertBoundPairing(this.host.settings(), committed);
    return validatedIdentity;
  }

  deauthorize(): Promise<void> {
    // Revoke old-epoch entry points synchronously at user intent, before any
    // awaited setting writes or earlier lifecycle operation can resume.
    ++this.runtimeGeneration;
    // Detach after the immediate stop so queued disposal cannot stop it twice.
    const scheduler = this.scheduler;
    this.scheduler = undefined;
    scheduler?.stop();
    const retiring = this.controller?.beginRuntimeDisposal();
    // Retain the rejection for the awaited transition without an unhandled
    // promise if an earlier queued initializer must finish first.
    if (retiring) void retiring.catch(() => undefined);
    if (this.boundary?.oauth && !this.oauthSessions.has(this.boundary.oauth)) {
      this.boundary.oauth.clearTokens();
    }
    for (const session of this.oauthSessions) session.clearTokens();
    this.oauthSessions.clear();
    return this.serializeLifecycle(async () => {
      // Old-pairing operations and their atomic/durable completions must
      // quiesce BEFORE the unpairing namespace is made persistent.
      if (retiring) await retiring;
      await this.disposeProduct(false);
      await this.host.mutateSettings(latest => ({
        ...latest, remoteRootId: "", pairingStateNamespace: `pairing-${globalThis.crypto.randomUUID()}`,
        firstSyncCompleted: false, recoveryInProgress: false, recoveryBackupId: "", scopeReconcileRequired: false,
        startupResumeEnabled: false, localChangeEnabled: false, periodicEnabled: false,
      }));
    });
  }

  async disposeProduct(retire = true): Promise<void> {
    if (retire) ++this.runtimeGeneration;
    // Each superseded boundary retains references to an OAuth session. Stop
    // pending exchanges/refreshes without deleting still-valid stored tokens.
    for (const session of this.oauthSessions) session.retirePendingOperations();
    this.scheduler?.stop(); this.scheduler = undefined;
    const controller = this.controller;
    // Remove live references synchronously: a competing initialize must not be
    // cleared when an older controller's asynchronous disposal finally resolves.
    this.controller = undefined;
    this.unsubscribeSurface?.(); this.unsubscribeSurface = undefined;
    this.unsubscribeLocalInventory?.(); this.unsubscribeLocalInventory = undefined;
    this.localInventory = undefined;
    const attentionPersistence = this.attentionPersistence;
    this.attentionPersistence = undefined;
    const disposeRawLocal = this.rawLocalDisposable;
    this.rawLocalDisposable = undefined;
    this.local = undefined; this.boundary = undefined; this.state = undefined; this.audit = undefined; this.attention = undefined;
    // Keep the old adapters and persistence alive until an in-flight run has
    // cancelled or safely completed its atomic operation and durable commit.
    try {
      if (controller) await controller.beginRuntimeDisposal();
    } finally {
      disposeRawLocal?.();
      attentionPersistence?.dispose();
    }
  }

  private async createLocalAdapter(): Promise<LocalVaultPort> {
    if (Platform.isDesktopApp) {
      const module = await import("../local/desktop-local-vault");
      return module.createDesktopLocalVaultAdapter(this.host.app);
    }
    this.host.diagnostics?.info("runtime", "mobile-vault-boundary-selected", { result: "mobile-adapter" });
    return new ObsidianLocalVaultAdapter(this.host.app, {
      accessBoundary: new MobileVaultAccessBoundary(),
      adapterMutationFallback: true,
    });
  }
}

export function notifyWithNotice(message: string): void { new Notice(message); }