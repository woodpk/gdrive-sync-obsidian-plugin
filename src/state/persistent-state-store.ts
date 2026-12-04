import type {
  AuthoritativeBaseTransition,
  BaseFingerprint,
  DeviceIdentity,
  DurableRemoteChangeBatch,
  LocalMutationTransaction,
  PersistenceRevision,
  RecoverableMutationEffect,
  RecoverableMutationEffectV1_1,
  RecoverableOperationIntent,
  RecoverableOperationIntentV1_1,
  RemoteIngestionBatchId,
  RestartRecoveryDirective,
  SemanticStateGeneration,
  SemanticStateValidationIssue,
  SemanticStateValidator,
  StateBackupReceipt,
  StateLoadContext,
  StateLoadResult,
  StateMigrationAssessment,
  StateRevision,
  StateSaveResult,
  SynchronizationAuthorityLoadResultV1_1,
  SynchronizationAuthorityMetadata,
  SynchronizationAuthorityMetadataV1_1,
  SynchronizationAuthoritySaveResult,
  SynchronizationAuthorityStoreV1_1,
  SynchronizationStateStore,
  TrustedSynchronizationState,
  VaultIdentity,
  VaultPath,
} from "../contracts";
import type { DiagnosticLogger } from "../diagnostics/diagnostic-logger";
import { emitStateRecoveryDiagnostic } from "../diagnostics/authority-state-recovery-diagnostics";
import {
  appendDurableRemoteChangeBatch,
  contractId,
  durableCursorCanAdvance,
  durableRemoteChangeBatchSemanticallyEquivalent,
  inspectDurableCursorHistory,
  exactBaseAuthorityMatches,
  folderCreateDescriptorIsSelfConsistent,
  recoverableOperationV1_1IsComplete,
  recoverableOperationV1_1RestartRecoveryDirectives,
} from "../contracts";

export interface StateByteStorage {
  read(): Promise<Uint8Array | undefined>;
  write(bytes: Uint8Array): Promise<void>;
  backup(bytes: Uint8Array): Promise<string>;
  compareAndSwap?(expected: Uint8Array | undefined, replacement: Uint8Array): Promise<boolean>;
}

export interface DurableBaseAuthorityEntry {
  readonly path: VaultPath;
  readonly fingerprint: BaseFingerprint;
}

export interface DurableRemoteBatchReduction {
  readonly batchId: RemoteIngestionBatchId;
  readonly complete: boolean;
  readonly durableFactRefs: readonly string[];
}

/** Historical v1 authority schema retained only for explicit migration. */
export interface DurableSynchronizationAuthorityStateV1 extends TrustedSynchronizationState, SynchronizationAuthorityMetadata {
  readonly authoritySchemaVersion: 1;
  readonly baseAuthority: readonly DurableBaseAuthorityEntry[];
  readonly learnedRemoteReductions: readonly DurableRemoteBatchReduction[];
}

/** Authoritative v1.1 synchronization persistence schema. */
export interface DurableSynchronizationAuthorityState extends TrustedSynchronizationState, SynchronizationAuthorityMetadataV1_1 {
  readonly authoritySchemaVersion: 2;
  readonly baseAuthority: readonly DurableBaseAuthorityEntry[];
  readonly learnedRemoteReductions: readonly DurableRemoteBatchReduction[];
}

type PersistedState = TrustedSynchronizationState | DurableSynchronizationAuthorityStateV1 | DurableSynchronizationAuthorityState;
interface PersistedEnvelope { readonly envelopeVersion: 1; readonly checksum: string; readonly state: PersistedState; }

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const stages: readonly RecoverableMutationEffectV1_1["stage"][] = ["intent-persisted", "dispatch-authorized", "outcome-unknown", "effect-verified", "state-committed"];

function checksum(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) { hash ^= value.charCodeAt(i); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return `fnv1a32:${hash.toString(16).padStart(8, "0")}`;
}
function isString(value: unknown): value is string { return typeof value === "string" && value.length > 0; }
function isPathString(value: unknown): value is string { return typeof value === "string"; }
function isNonEmptyPath(value: unknown): value is string { return isString(value); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null; }
function unique(values: readonly string[]): boolean { return new Set(values).size === values.length; }
function bytesEqual(a: Uint8Array | undefined, b: Uint8Array | undefined): boolean {
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}
function nextBrandedRevision<T extends "StateRevision" | "SemanticStateGeneration">(current: string, brand: T): StateRevision | SemanticStateGeneration {
  const match = /^(.*?)(\d+)$/.exec(current);
  const next = match ? `${match[1]}${Number(match[2]) + 1}` : `${current}:1`;
  return contractId<T>(next) as StateRevision | SemanticStateGeneration;
}
function nextPersistenceRevision(current: PersistenceRevision): PersistenceRevision { return nextBrandedRevision(String(current), "StateRevision") as PersistenceRevision; }
function nextSemanticGeneration(current: SemanticStateGeneration): SemanticStateGeneration { return nextBrandedRevision(String(current), "SemanticStateGeneration") as SemanticStateGeneration; }

function validateLegacyStateShape(state: unknown): state is TrustedSynchronizationState {
  if (!isRecord(state)) return false;
  if (!Number.isInteger(state.schemaVersion) || !isString(state.stateRevision) || !isString(state.vaultIdentity) || !isString(state.deviceIdentity)) return false;
  if (!Array.isArray(state.base) || !Array.isArray(state.remoteMappings) || !Array.isArray(state.tombstones) || !Array.isArray(state.operations) || !Array.isArray(state.knownDevices)) return false;
  const basePaths = state.base.map(entry => isRecord(entry) ? String(entry.path ?? "") : "");
  const mappingIds = state.remoteMappings.map(entry => isRecord(entry) ? String(entry.remoteObjectId ?? "") : "");
  const operationIds = state.operations.map(entry => isRecord(entry) ? String(entry.operationId ?? "") : "");
  const deviceIds = state.knownDevices.map(entry => isRecord(entry) ? String(entry.deviceId ?? "") : "");
  if (basePaths.some(path => path.length === 0) || mappingIds.some(id => id.length === 0) || operationIds.some(id => id.length === 0) || deviceIds.some(id => id.length === 0)) return false;
  return unique(basePaths) && unique(mappingIds) && unique(operationIds) && unique(deviceIds);
}

function hasAuthorityMarker(state: unknown): state is Record<string, unknown> & { authoritySchemaVersion: unknown } {
  return isRecord(state) && Object.prototype.hasOwnProperty.call(state, "authoritySchemaVersion");
}

function isStage(value: unknown): value is RecoverableMutationEffectV1_1["stage"] { return typeof value === "string" && stages.includes(value as RecoverableMutationEffectV1_1["stage"]); }
function isCanonicalContentProof(value: unknown): boolean {
  return isRecord(value)
    && value.algorithm === "sha256"
    && isString(value.hash)
    && Number.isSafeInteger(value.sizeBytes)
    && Number(value.sizeBytes) >= 0;
}
function isIdentityAuthority(value: unknown): boolean {
  return isRecord(value)
    && value.status === "unique"
    && isString(value.generation)
    && isNonEmptyPath(value.path)
    && isString(value.remoteObjectId);
}
function isBaseAuthority(value: unknown): boolean {
  return isRecord(value)
    && isString(value.generation)
    && isNonEmptyPath(value.path)
    && isString(value.fingerprint);
}
function canonicalContentEqual(a: unknown, b: unknown): boolean {
  return isRecord(a) && isRecord(b)
    && a.algorithm === b.algorithm
    && a.hash === b.hash
    && a.sizeBytes === b.sizeBytes;
}

function isFolderDescriptorShape(descriptor: unknown): boolean {
  if (!isRecord(descriptor)) return false;
  if (descriptor.kind !== "local-folder-create" && descriptor.kind !== "remote-folder-create") return false;
  if (!isString(descriptor.intentId) || !isPathString(descriptor.targetPath) || descriptor.mutationKind !== "create") return false;
  if (!isRecord(descriptor.pathAuthority)) return false;
  const authority = descriptor.pathAuthority;
  if (!isString(authority.generation) || !isPathString(authority.targetPath) || !isPathString(authority.parentPath) || !isString(authority.pathComparisonKey) || authority.expectedTarget !== "absent") return false;
  if (descriptor.kind === "local-folder-create") return descriptor.targetSide === "local";
  if (descriptor.targetSide !== "remote" || !isString(descriptor.parentRemoteObjectId) || !isRecord(descriptor.remoteMutation)) return false;
  const mutation = descriptor.remoteMutation;
  return mutation.kind === "reserved-folder-create" && isString(mutation.intentId) && isString(mutation.reservedRemoteObjectId) && isPathString(mutation.path);
}

function isRemoteFileMutationShape(value: unknown): boolean {
  if (!isRecord(value) || !isString(value.intentId) || !isNonEmptyPath(value.path)) return false;
  if (value.kind === "reserved-file-create") {
    return isString(value.reservedRemoteObjectId) && isCanonicalContentProof(value.intendedContent);
  }
  if (value.kind === "existing-file-content-update") {
    return isString(value.remoteObjectId)
      && isString(value.expectedRevision)
      && value.updateProtocol === "stable-object-in-place"
      && isCanonicalContentProof(value.intendedContent)
      && isIdentityAuthority(value.identityAuthority);
  }
  return false;
}

function isV1DescriptorShape(descriptor: unknown): boolean {
  if (!isRecord(descriptor)) return false;
  switch (descriptor.kind) {
    case "local-file":
      return descriptor.targetSide === "local"
        && (descriptor.mutationKind === "create" || descriptor.mutationKind === "replace")
        && isNonEmptyPath(descriptor.targetPath)
        && isString(descriptor.localTransactionId)
        && isCanonicalContentProof(descriptor.intendedContent);
    case "remote-file":
      return descriptor.targetSide === "remote"
        && (descriptor.mutationKind === "create" || descriptor.mutationKind === "update")
        && isNonEmptyPath(descriptor.targetPath)
        && isRemoteFileMutationShape(descriptor.remoteMutation)
        && isCanonicalContentProof(descriptor.intendedContent);
    case "move":
      return (descriptor.targetSide === "local" || descriptor.targetSide === "remote")
        && isNonEmptyPath(descriptor.fromPath)
        && isNonEmptyPath(descriptor.toPath)
        && descriptor.fromPath !== descriptor.toPath
        && (descriptor.remoteObjectId === undefined || isString(descriptor.remoteObjectId))
        && isIdentityAuthority(descriptor.identityAuthority)
        && (descriptor.targetSide !== "remote" || isString(descriptor.remoteObjectId));
    case "trash":
      return (descriptor.targetSide === "local" || descriptor.targetSide === "remote")
        && isNonEmptyPath(descriptor.path)
        && (descriptor.remoteObjectId === undefined || isString(descriptor.remoteObjectId))
        && isBaseAuthority(descriptor.baseAuthority)
        && (descriptor.identityAuthority === undefined || isIdentityAuthority(descriptor.identityAuthority))
        && (descriptor.targetSide !== "remote" || (isString(descriptor.remoteObjectId) && isIdentityAuthority(descriptor.identityAuthority)));
    default:
      return false;
  }
}

function isEffectV1_1Shape(effect: unknown): effect is RecoverableMutationEffectV1_1 {
  if (!isRecord(effect) || !isString(effect.effectId) || !isStage(effect.stage)) return false;
  if (!isRecord(effect.descriptor)) return false;
  return isFolderDescriptorShape(effect.descriptor) || isV1DescriptorShape(effect.descriptor);
}

function isIntentV1_1Shape(intent: unknown): intent is RecoverableOperationIntentV1_1 {
  if (!isRecord(intent) || !isString(intent.operationId) || !isString(intent.intentId) || !isRecord(intent.semanticAuthority) || !isString(intent.semanticAuthority.generation) || !Array.isArray(intent.effects)) return false;
  if (intent.logicalKind === "single-effect" && intent.effects.length !== 1) return false;
  if (intent.logicalKind === "clean-text-merge" && intent.effects.length < 2) return false;
  if (intent.logicalKind !== "single-effect" && intent.logicalKind !== "clean-text-merge") return false;
  return intent.effects.every(isEffectV1_1Shape);
}

function isAuthorityCommonShape(state: unknown): state is TrustedSynchronizationState & SynchronizationAuthorityMetadataV1_1 & { baseAuthority: readonly DurableBaseAuthorityEntry[]; learnedRemoteReductions: readonly DurableRemoteBatchReduction[] } {
  if (!validateLegacyStateShape(state) || !isRecord(state)) return false;
  return isString(state.persistenceRevision)
    && state.persistenceRevision === state.stateRevision
    && isString(state.semanticGeneration)
    && Array.isArray(state.learnedRemoteBatches)
    && Array.isArray(state.pathConvergence)
    && Array.isArray(state.operationIntents)
    && Array.isArray(state.localTransactions)
    && Array.isArray(state.baseAuthority)
    && Array.isArray(state.learnedRemoteReductions);
}

export function isDurableSynchronizationAuthorityStateV1(state: unknown): state is DurableSynchronizationAuthorityStateV1 {
  if (!isAuthorityCommonShape(state) || !isRecord(state) || state.authoritySchemaVersion !== 1) return false;
  return state.operationIntents.every(intent => {
    if (!isRecord(intent) || !isString(intent.operationId) || !isString(intent.intentId) || !isRecord(intent.semanticAuthority) || !isString(intent.semanticAuthority.generation) || !Array.isArray(intent.effects)) return false;
    if (intent.logicalKind === "single-effect" && intent.effects.length !== 1) return false;
    if (intent.logicalKind === "clean-text-merge" && intent.effects.length < 2) return false;
    if (intent.logicalKind !== "single-effect" && intent.logicalKind !== "clean-text-merge") return false;
    return intent.effects.every(effect => isRecord(effect) && isString(effect.effectId) && isStage(effect.stage) && isV1DescriptorShape(effect.descriptor));
  });
}

export function isDurableSynchronizationAuthorityState(state: unknown): state is DurableSynchronizationAuthorityState {
  return isAuthorityCommonShape(state) && isRecord(state) && state.authoritySchemaVersion === 2 && state.operationIntents.every(isIntentV1_1Shape);
}

function parseEnvelope(bytes: Uint8Array): { status: "ok"; envelope: PersistedEnvelope } | { status: "malformed" | "truncated" | "integrity-check-failed" | "internally-inconsistent"; detail: string } {
  const raw = decoder.decode(bytes); let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch (error) {
    const trimmed = raw.trim();
    return { status: trimmed.startsWith("{") && !trimmed.endsWith("}") ? "truncated" : "malformed", detail: error instanceof Error ? error.message : "invalid JSON" };
  }
  if (!isRecord(parsed)) return { status: "malformed", detail: "state envelope must be an object" };
  const envelope = parsed as Partial<PersistedEnvelope>;
  if (envelope.envelopeVersion !== 1 || !isString(envelope.checksum) || !validateLegacyStateShape(envelope.state)) return { status: "internally-inconsistent", detail: "state envelope or required state fields are inconsistent" };
  const payload = JSON.stringify(envelope.state);
  if (checksum(payload) !== envelope.checksum) return { status: "integrity-check-failed", detail: "persisted state checksum does not match payload" };
  return { status: "ok", envelope: envelope as PersistedEnvelope };
}
function serialize(state: PersistedState): Uint8Array {
  const payload = JSON.stringify(state);
  return encoder.encode(JSON.stringify({ envelopeVersion: 1, checksum: checksum(payload), state } satisfies PersistedEnvelope));
}
function semanticProjection(state: DurableSynchronizationAuthorityState): string {
  return JSON.stringify({ vaultIdentity: state.vaultIdentity, deviceIdentity: state.deviceIdentity, base: state.base, baseAuthority: state.baseAuthority, remoteMappings: state.remoteMappings, tombstones: state.tombstones, changeCursor: state.changeCursor, learnedRemoteBatches: state.learnedRemoteBatches, learnedRemoteReductions: state.learnedRemoteReductions, pathConvergence: state.pathConvergence, knownDevices: state.knownDevices });
}
function sameSemanticAuthority(a: DurableSynchronizationAuthorityState, b: DurableSynchronizationAuthorityState): boolean { return semanticProjection(a) === semanticProjection(b); }

/** Carry unchanged converged-path authority through one exact semantic CAS. */
export function rebaseConvergenceGeneration(
  state: DurableSynchronizationAuthorityState,
  generation: SemanticStateGeneration,
): DurableSynchronizationAuthorityState {
  return {
    ...state,
    pathConvergence: state.pathConvergence.map(entry => entry.state.status === "converged"
      ? { ...entry, state: { ...entry.state, generation } }
      : entry),
  };
}

function rebaseCompletedEffectSemanticAuthority(
  effect: RecoverableMutationEffectV1_1,
  generation: SemanticStateGeneration,
): RecoverableMutationEffectV1_1 {
  const descriptor = effect.descriptor;
  if (descriptor.kind === "remote-file" && descriptor.remoteMutation.kind === "existing-file-content-update") {
    return {
      ...effect,
      descriptor: {
        ...descriptor,
        remoteMutation: {
          ...descriptor.remoteMutation,
          identityAuthority: { ...descriptor.remoteMutation.identityAuthority, generation },
        },
      },
    };
  }
  if (descriptor.kind === "move") {
    return {
      ...effect,
      descriptor: {
        ...descriptor,
        identityAuthority: { ...descriptor.identityAuthority, generation },
      },
    };
  }
  if (descriptor.kind === "trash") {
    return {
      ...effect,
      descriptor: {
        ...descriptor,
        baseAuthority: { ...descriptor.baseAuthority, generation },
        ...(descriptor.identityAuthority
          ? { identityAuthority: { ...descriptor.identityAuthority, generation } }
          : {}),
      },
    };
  }
  if (descriptor.kind === "local-folder-create" || descriptor.kind === "remote-folder-create") {
    return {
      ...effect,
      descriptor: {
        ...descriptor,
        pathAuthority: { ...descriptor.pathAuthority, generation },
      },
    };
  }
  return effect;
}

/**
 * A fully state-committed intent is inert: its physical effects are already
 * independently verified and its canonical state is already durable. When the
 * split-domain state adapter advances the semantic generation for that canonical commit,
 * keep only that completed journal record aligned with the new generation so a
 * later restart treats it as idempotently complete rather than stale work. Never
 * rebase an intent that could still authorize or recover a physical mutation.
 */
export function rebaseCompletedIntentSemanticAuthority(
  state: DurableSynchronizationAuthorityState,
  generation: SemanticStateGeneration,
): DurableSynchronizationAuthorityState {
  let changed = false;
  const operationIntents = state.operationIntents.map(intent => {
    if (intent.semanticAuthority.generation === generation
      || intent.effects.length === 0
      || !intent.effects.every(effect => effect.stage === "state-committed")) return intent;
    changed = true;
    if (intent.logicalKind === "single-effect") {
      return {
        ...intent,
        semanticAuthority: { ...intent.semanticAuthority, generation },
        effects: [rebaseCompletedEffectSemanticAuthority(intent.effects[0], generation)] as const,
      };
    }
    const [first, second, ...rest] = intent.effects;
    return {
      ...intent,
      semanticAuthority: { ...intent.semanticAuthority, generation },
      effects: [
        rebaseCompletedEffectSemanticAuthority(first, generation),
        rebaseCompletedEffectSemanticAuthority(second, generation),
        ...rest.map(effect => rebaseCompletedEffectSemanticAuthority(effect, generation)),
      ] as const,
    };
  });
  return changed ? { ...state, operationIntents } : state;
}

function issue(code: SemanticStateValidationIssue["code"], detail: string, path?: VaultPath, invariantCategory?: string): SemanticStateValidationIssue { return { code, detail, ...(path ? { path } : {}), ...(invariantCategory ? { invariantCategory } : {}) }; }

function durableRemoteBatchTransitionIssues(
  current: DurableSynchronizationAuthorityState,
  candidate: DurableSynchronizationAuthorityState,
): SemanticStateValidationIssue[] {
  const issues: SemanticStateValidationIssue[] = [];
  for (const durable of current.learnedRemoteBatches) {
    const replacement = candidate.learnedRemoteBatches.find(
      item => item.checkpoint.batchId === durable.checkpoint.batchId);
    if (replacement) {
      if (!durableRemoteChangeBatchSemanticallyEquivalent(durable, replacement)
          || replacement.checkpoint.persistenceRevision !== durable.checkpoint.persistenceRevision) {
        issues.push(issue(
          "ingestion-checkpoint-inconsistent",
          "canonical state save cannot rewrite an existing durable remote batch",
          undefined,
          "remote-ingestion-immutability",
        ));
      }
      continue;
    }
    const reduction = current.learnedRemoteReductions.find(
      item => item.batchId === durable.checkpoint.batchId);
    if (!reduction?.complete || (durable.changes.length > 0 && reduction.durableFactRefs.length === 0)) {
      issues.push(issue(
        "ingestion-checkpoint-inconsistent",
        "canonical state save cannot remove an unreduced durable remote batch",
        undefined,
        "remote-ingestion-retirement",
      ));
    }
  }
  return issues;
}

function folderJournalIssues(intent: RecoverableOperationIntentV1_1, effect: RecoverableMutationEffectV1_1): SemanticStateValidationIssue[] {
  const descriptor = effect.descriptor;
  if (descriptor.kind !== "local-folder-create" && descriptor.kind !== "remote-folder-create") return [];
  const issues: SemanticStateValidationIssue[] = [];
  if (!folderCreateDescriptorIsSelfConsistent(descriptor)) issues.push(issue("other-semantic-inconsistency", "folder-create descriptor is internally inconsistent", descriptor.targetPath, "folder-journal-descriptor"));
  if (descriptor.intentId !== intent.intentId) issues.push(issue("journal-reference-incomplete", "folder descriptor intent identity disagrees with operation intent", descriptor.targetPath, "folder-journal-intent"));
  if (descriptor.targetPath !== descriptor.pathAuthority.targetPath || descriptor.pathAuthority.generation !== intent.semanticAuthority.generation) issues.push(issue("other-semantic-inconsistency", "folder target/path authority disagrees with durable operation authority", descriptor.targetPath, "folder-path-authority"));
  if (descriptor.kind === "remote-folder-create") {
    if (descriptor.remoteMutation.intentId !== descriptor.intentId || descriptor.remoteMutation.path !== descriptor.targetPath) issues.push(issue("other-semantic-inconsistency", "reserved remote folder mutation identity disagrees with descriptor path/intent", descriptor.targetPath, "folder-remote-identity"));
    if (!isString(descriptor.parentRemoteObjectId) || !isString(descriptor.remoteMutation.reservedRemoteObjectId)) issues.push(issue("other-semantic-inconsistency", "remote folder-create durable identity is incomplete", descriptor.targetPath, "folder-remote-identity"));
  }
  return issues;
}

function physicalDescriptorIssues(intent: RecoverableOperationIntentV1_1, effect: RecoverableMutationEffectV1_1): SemanticStateValidationIssue[] {
  const descriptor = effect.descriptor;
  if (descriptor.kind === "local-folder-create" || descriptor.kind === "remote-folder-create") return [];
  const issues: SemanticStateValidationIssue[] = [];
  const generation = intent.semanticAuthority.generation;
  if (descriptor.kind === "local-file") {
    if (descriptor.targetSide !== "local" || !isString(descriptor.localTransactionId) || !isCanonicalContentProof(descriptor.intendedContent)) issues.push(issue("other-semantic-inconsistency", "local-file descriptor lacks complete target/transaction/content authority", descriptor.targetPath, "journal-descriptor"));
    return issues;
  }
  if (descriptor.kind === "remote-file") {
    const mutation = descriptor.remoteMutation;
    if (descriptor.targetSide !== "remote" || mutation.path !== descriptor.targetPath || !canonicalContentEqual(mutation.intendedContent, descriptor.intendedContent)) issues.push(issue("other-semantic-inconsistency", "remote-file descriptor disagrees with operation/path/content intent", descriptor.targetPath, "journal-descriptor"));
    if (descriptor.mutationKind === "create" && mutation.kind !== "reserved-file-create") issues.push(issue("other-semantic-inconsistency", "remote create descriptor must use reserved-file-create identity", descriptor.targetPath, "journal-descriptor"));
    if (descriptor.mutationKind === "update") {
      if (mutation.kind !== "existing-file-content-update") issues.push(issue("other-semantic-inconsistency", "remote update descriptor must use existing-file-content-update identity", descriptor.targetPath, "journal-descriptor"));
      else if (mutation.identityAuthority.generation !== generation || mutation.identityAuthority.path !== descriptor.targetPath || mutation.identityAuthority.remoteObjectId !== mutation.remoteObjectId) issues.push(issue("other-semantic-inconsistency", "remote update identity authority is inconsistent", descriptor.targetPath, "journal-descriptor"));
    }
    return issues;
  }
  if (descriptor.kind === "move") {
    const identity = descriptor.identityAuthority;
    if (identity.generation !== generation || identity.path !== descriptor.fromPath || (descriptor.remoteObjectId !== undefined && descriptor.remoteObjectId !== identity.remoteObjectId) || (descriptor.targetSide === "remote" && descriptor.remoteObjectId !== identity.remoteObjectId)) issues.push(issue("other-semantic-inconsistency", "move descriptor identity/from-path authority is inconsistent", descriptor.fromPath, "journal-descriptor"));
    return issues;
  }
  const base = descriptor.baseAuthority;
  if (base.generation !== generation || base.path !== descriptor.path) issues.push(issue("other-semantic-inconsistency", "trash BASE authority is inconsistent with durable operation authority", descriptor.path, "journal-descriptor"));
  const identity = descriptor.identityAuthority;
  if (identity && (identity.generation !== generation || identity.path !== descriptor.path || (descriptor.remoteObjectId !== undefined && identity.remoteObjectId !== descriptor.remoteObjectId))) issues.push(issue("other-semantic-inconsistency", "trash identity authority is inconsistent", descriptor.path, "journal-descriptor"));
  if (descriptor.targetSide === "remote" && (!descriptor.remoteObjectId || !identity || identity.remoteObjectId !== descriptor.remoteObjectId)) issues.push(issue("other-semantic-inconsistency", "remote trash lacks exact remote identity authority", descriptor.path, "journal-descriptor"));
  return issues;
}

/** Fail-closed semantic validator for the authoritative v1.1 durable state. */
export class DurableSemanticStateValidator implements SemanticStateValidator<DurableSynchronizationAuthorityState> {
  constructor(private readonly extensionChecks: readonly ((state: DurableSynchronizationAuthorityState) => string | undefined)[] = []) {}
  validate(state: DurableSynchronizationAuthorityState): readonly SemanticStateValidationIssue[] {
    const issues: SemanticStateValidationIssue[] = [];
    const active = state.knownDevices.filter(device => device.deviceId === state.deviceIdentity);
    if (active.length !== 1) issues.push(issue("active-device-missing", "active installation must appear exactly once in known-device authority", undefined, "device-authority"));
    const basePaths = state.base.map(entry => String(entry.path));
    if (!unique(basePaths)) issues.push(issue("duplicate-base-path", "BASE contains duplicate logical paths", undefined, "base-uniqueness"));
    const mappingObjectIds = state.remoteMappings.map(mapping => String(mapping.remoteObjectId));
    const mappingPaths = state.remoteMappings.map(mapping => String(mapping.path));
    if (!unique(mappingObjectIds) || !unique(mappingPaths)) issues.push(issue("duplicate-remote-object-mapping", "remote mappings are not one-to-one", undefined, "remote-identity"));
    for (const mapping of state.remoteMappings) {
      const base = state.base.find(entry => entry.path === mapping.path);
      if (!base || !base.remoteExisted || (base.remoteObjectId && base.remoteObjectId !== mapping.remoteObjectId) || base.entityKind !== mapping.entityKind) issues.push(issue("mapping-base-disagreement", "remote mapping disagrees with durable BASE authority", mapping.path, "mapping-base-consistency"));
    }
    for (const tombstone of state.tombstones) if (state.base.some(base => base.path === tombstone.path)) issues.push(issue("base-tombstone-overlap", "a path cannot be both BASE-present and tombstoned", tombstone.path, "deletion-authority"));
    const baseAuthorityPaths = state.baseAuthority.map(entry => String(entry.path));
    if (!unique(baseAuthorityPaths)) issues.push(issue("other-semantic-inconsistency", "BASE fingerprint authority contains duplicate paths", undefined, "base-fingerprint-uniqueness"));
    for (const authority of state.baseAuthority) if (!state.base.some(base => base.path === authority.path)) issues.push(issue("other-semantic-inconsistency", "BASE fingerprint has no corresponding BASE entry", authority.path, "base-fingerprint-orphan"));

    const operationIds = state.operationIntents.map(intent => String(intent.operationId));
    if (!unique(operationIds)) issues.push(issue("journal-reference-incomplete", "recoverable operation journal contains duplicate operation IDs", undefined, "journal-identity"));
    for (const intent of state.operationIntents) {
      const effectIds = intent.effects.map(effect => effect.effectId);
      if (!unique(effectIds)) issues.push(issue("journal-reference-incomplete", "recoverable operation contains duplicate effect IDs", undefined, "journal-effects"));
      for (const effect of intent.effects) {
        if ((effect.stage === "effect-verified" || effect.stage === "state-committed") && !isString(effect.verificationEvidenceRef)) issues.push(issue("journal-reference-incomplete", "verified/committed effect lacks durable verification reference", undefined, "journal-verification"));
        issues.push(...folderJournalIssues(intent, effect));
        issues.push(...physicalDescriptorIssues(intent, effect));
      }
    }
    if (state.learnedRemoteBatches.length > 0 && !state.changeCursor)
      issues.push(issue("ingestion-checkpoint-inconsistent", "learned remote backlog requires a canonical change cursor", undefined, "remote-ingestion"));
    const batchIds = state.learnedRemoteBatches.map(batch => String(batch.checkpoint.batchId));
    if (!unique(batchIds)) issues.push(issue("ingestion-checkpoint-inconsistent", "learned remote backlog contains duplicate batch IDs", undefined, "remote-ingestion"));
    if (state.changeCursor) {
      const history = inspectDurableCursorHistory(state.learnedRemoteBatches, state.changeCursor);
      if (history.status === "invalid") {
        const detail = history.reason === "duplicate-successor"
          ? "learned remote backlog contains multiple outgoing advancing edges for one starting cursor"
          : history.reason === "duplicate-predecessor"
            ? "learned remote backlog contains multiple advancing predecessors for one terminal cursor"
            : history.reason === "disconnected-edge"
              ? "learned remote backlog contains advancing history disconnected from the canonical cursor"
              : history.reason === "out-of-order"
                ? "learned remote backlog observation order disagrees with its cursor history"
                : "learned remote backlog contains a cursor cycle";
        issues.push(issue(
          "ingestion-checkpoint-inconsistent",
          detail,
          undefined,
          "remote-ingestion",
        ));
      }
    }
    const reductionIds = state.learnedRemoteReductions.map(reduction => String(reduction.batchId));
    if (!unique(reductionIds)) issues.push(issue("ingestion-checkpoint-inconsistent", "remote-batch reductions contain duplicate batch IDs", undefined, "remote-ingestion"));
    for (const reduction of state.learnedRemoteReductions) {
      if (!state.learnedRemoteBatches.some(batch => batch.checkpoint.batchId === reduction.batchId) && !reduction.complete) issues.push(issue("ingestion-checkpoint-inconsistent", "incomplete reduction references a batch no longer retained", undefined, "remote-ingestion"));
      if (reduction.complete && reduction.durableFactRefs.some(ref => !isString(ref))) issues.push(issue("ingestion-checkpoint-inconsistent", "completed reduction contains an invalid durable fact reference", undefined, "remote-ingestion"));
    }
    if (state.persistenceRevision !== state.stateRevision) issues.push(issue("other-semantic-inconsistency", "persistenceRevision must equal the legacy stateRevision CAS sequence", undefined, "revision-domain"));
    for (const check of this.extensionChecks) { const detail = check(state); if (detail) issues.push(issue("other-semantic-inconsistency", detail, undefined, "extension-invariant")); }
    return issues;
  }
}

export class MemoryStateByteStorage implements StateByteStorage {
  bytes?: Uint8Array; readonly backups = new Map<string, Uint8Array>();
  async read() { return this.bytes ? this.bytes.slice() : undefined; }
  async write(bytes: Uint8Array) { this.bytes = bytes.slice(); }
  async compareAndSwap(expected: Uint8Array | undefined, replacement: Uint8Array) { if (!bytesEqual(this.bytes, expected)) return false; this.bytes = replacement.slice(); return true; }
  async backup(bytes: Uint8Array) { const id = `backup-${this.backups.size + 1}`; this.backups.set(id, bytes.slice()); return id; }
}

export type StateMigration = (state: TrustedSynchronizationState, targetSchemaVersion: number) => TrustedSynchronizationState;
export type AuthorityStateMigration = (state: TrustedSynchronizationState, targetSchemaVersion: number) => DurableSynchronizationAuthorityState;
export type RecoveryReplacementResult = { readonly status: "replaced"; readonly backup: StateBackupReceipt; readonly stateRevision: StateRevision } | { readonly status: "concurrent-change" | "not-recovery" | "recovery-required"; readonly reason: string; readonly backup?: StateBackupReceipt };
export type AuthorityV1MigrationResult = { readonly status: "migrated"; readonly backup: StateBackupReceipt; readonly persistenceRevision: PersistenceRevision; readonly semanticGeneration: SemanticStateGeneration } | { readonly status: "not-required" | "recovery-required"; readonly reason: string };

export class PersistentSynchronizationStateStore implements SynchronizationStateStore, SynchronizationAuthorityStoreV1_1<DurableSynchronizationAuthorityState> {
  private readonly semanticValidator: DurableSemanticStateValidator;
  constructor(private readonly storage: StateByteStorage, readonly currentSchemaVersion = 1, semanticValidator: DurableSemanticStateValidator = new DurableSemanticStateValidator(), protected readonly diagnostics?: DiagnosticLogger) { this.semanticValidator = semanticValidator; }

  async load(context: StateLoadContext): Promise<StateLoadResult> {
    const result = await this.loadCore(context);
    if (result.status === "trusted") {
      const state = result.state;
      emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.authority", "state-load-result", {
        stateStatus: "trusted",
        stateRevision: String(state.stateRevision),
        ...(isDurableSynchronizationAuthorityState(state) ? {
          persistenceRevision: String(state.persistenceRevision),
          semanticGeneration: String(state.semanticGeneration),
          operationCount: state.operationIntents.length,
          localCount: state.localTransactions.length,
          count: state.learnedRemoteBatches.length,
          cursorPresent: state.changeCursor !== undefined,
        } : {}),
      });
    } else {
      emitStateRecoveryDiagnostic(this.diagnostics, result.status === "recovery-required" ? "warn" : "debug", "state.authority", "state-load-result", {
        stateStatus: result.status,
        ...(result.status === "recovery-required" ? { reason: result.reason } : {}),
      });
    }
    return result;
  }

  private async loadCore(context: StateLoadContext): Promise<StateLoadResult> {
    const bytes = await this.storage.read();
    if (!bytes) return context.expectation === "new-installation" ? { status: "uninitialized" } : { status: "recovery-required", reason: "expected-state-missing" };
    const parsed = parseEnvelope(bytes);
    if (parsed.status !== "ok") return { status: "recovery-required", reason: parsed.status, detail: parsed.detail };
    const state = parsed.envelope.state;
    if (state.schemaVersion !== this.currentSchemaVersion) return { status: "recovery-required", reason: "incompatible-version", detail: `state schema ${state.schemaVersion}, runtime schema ${this.currentSchemaVersion}` };
    if (context.expectedVaultIdentity && state.vaultIdentity !== context.expectedVaultIdentity) return { status: "recovery-required", reason: "internally-inconsistent", detail: "vault identity does not match expected pairing" };
    if (context.expectedDeviceIdentity && state.deviceIdentity !== context.expectedDeviceIdentity) return { status: "recovery-required", reason: "clone-or-restore-suspected", detail: "persisted device identity does not match this installation" };
    if (hasAuthorityMarker(state)) {
      if (state.authoritySchemaVersion === 2) {
        if (!isDurableSynchronizationAuthorityState(state)) return { status: "recovery-required", reason: "internally-inconsistent", detail: "malformed v1.1 authority state" };
        const issues = this.semanticValidator.validate(state);
        if (issues.length) return { status: "recovery-required", reason: "internally-inconsistent", detail: issues.map(item => `${item.code}:${item.invariantCategory ?? "state"}`).join(",") };
      } else if (state.authoritySchemaVersion === 1 && !isDurableSynchronizationAuthorityStateV1(state)) return { status: "recovery-required", reason: "internally-inconsistent", detail: "malformed v1 authority state" };
      else if (state.authoritySchemaVersion !== 1) return { status: "recovery-required", reason: "incompatible-version", detail: "unsupported authority schema" };
    }
    return { status: "trusted", state };
  }

  async saveTrusted(state: TrustedSynchronizationState, expectedRevision?: StateRevision): Promise<StateSaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.cas", "trusted-state-save-start", {
      stateRevision: String(state.stateRevision),
      ...(expectedRevision ? { expectedRevision: String(expectedRevision) } : {}),
      ...(isDurableSynchronizationAuthorityState(state) ? {
        persistenceRevision: String(state.persistenceRevision),
        semanticGeneration: String(state.semanticGeneration),
        operationCount: state.operationIntents.length,
        localCount: state.localTransactions.length,
      } : {}),
    });
    const result = await this.saveTrustedCore(state, expectedRevision);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "debug" : "warn", "state.cas", "trusted-state-save-result", {
      commitStatus: result.status,
      ...(result.status === "saved" ? { stateRevision: String(result.stateRevision) } : {}),
      ...(result.status === "stale-revision" && result.actualRevision ? { observedRevision: String(result.actualRevision) } : {}),
      ...(result.status === "recovery-required" ? { reason: result.reason } : {}),
    });
    return result;
  }

  private async saveTrustedCore(state: TrustedSynchronizationState, expectedRevision?: StateRevision): Promise<StateSaveResult> {
    if (!validateLegacyStateShape(state) || state.schemaVersion !== this.currentSchemaVersion) return { status: "recovery-required", reason: "refusing to persist internally inconsistent trusted state" };
    if (hasAuthorityMarker(state)) {
      if (state.authoritySchemaVersion === 2 && (!isDurableSynchronizationAuthorityState(state) || this.semanticValidator.validate(state).length > 0)) return { status: "recovery-required", reason: "refusing to persist semantically inconsistent v1.1 authority state" };
      if (state.authoritySchemaVersion === 1 && !isDurableSynchronizationAuthorityStateV1(state)) return { status: "recovery-required", reason: "refusing to persist malformed v1 authority state" };
      if (state.authoritySchemaVersion !== 1 && state.authoritySchemaVersion !== 2) return { status: "recovery-required", reason: "refusing unsupported authority schema" };
    }
    const currentBytes = await this.storage.read();
    if (currentBytes) {
      const current = parseEnvelope(currentBytes);
      if (current.status !== "ok") return { status: "recovery-required", reason: `existing state is ${current.status}` };
      if (expectedRevision && current.envelope.state.stateRevision !== expectedRevision) return { status: "stale-revision", actualRevision: current.envelope.state.stateRevision };
      if (isDurableSynchronizationAuthorityState(current.envelope.state)) {
        if (!isDurableSynchronizationAuthorityState(state))
          return { status: "recovery-required", reason: "refusing to downgrade trusted v1.1 authority through generic state persistence" };
        if (state.vaultIdentity !== current.envelope.state.vaultIdentity
            || state.deviceIdentity !== current.envelope.state.deviceIdentity)
          return { status: "recovery-required", reason: "refusing to change durable authority pairing identity through generic state persistence" };
        const transitionIssues = durableRemoteBatchTransitionIssues(current.envelope.state, state);
        if (transitionIssues.length > 0)
          return { status: "recovery-required", reason: transitionIssues.map(item => `${item.code}:${item.invariantCategory ?? "state"}:${item.detail}`).join(",") };
      }
    } else if (expectedRevision) return { status: "stale-revision" };
    const replacement = serialize(state as PersistedState);
    if (this.storage.compareAndSwap) {
      if (!await this.storage.compareAndSwap(currentBytes, replacement)) {
        const actual = await this.storage.read(); if (!actual) return { status: "stale-revision" };
        const parsed = parseEnvelope(actual); if (parsed.status !== "ok") return { status: "recovery-required", reason: `concurrently written state is ${parsed.status}` };
        return { status: "stale-revision", actualRevision: parsed.envelope.state.stateRevision };
      }
    } else await this.storage.write(replacement);
    return { status: "saved", stateRevision: state.stateRevision };
  }

  async loadAuthority(): Promise<SynchronizationAuthorityLoadResultV1_1<DurableSynchronizationAuthorityState>> {
    const result = await this.loadAuthorityCore();
    if (result.status === "trusted") {
      emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.authority", "authority-load-result", {
        stateStatus: "trusted",
        stateRevision: String(result.state.stateRevision),
        persistenceRevision: String(result.state.persistenceRevision),
        semanticGeneration: String(result.state.semanticGeneration),
        operationCount: result.state.operationIntents.length,
        localCount: result.state.localTransactions.length,
        count: result.state.learnedRemoteBatches.length,
        cursorPresent: result.state.changeCursor !== undefined,
      });
    } else {
      emitStateRecoveryDiagnostic(this.diagnostics, result.status === "recovery-required" ? "warn" : "debug", "state.authority", "authority-load-result", {
        stateStatus: result.status,
        ...(result.status === "recovery-required" && result.issues[0] ? { reason: result.issues[0].code } : {}),
      });
    }
    return result;
  }

  private async loadAuthorityCore(): Promise<SynchronizationAuthorityLoadResultV1_1<DurableSynchronizationAuthorityState>> {
    const bytes = await this.storage.read(); if (!bytes) return { status: "uninitialized" };
    const parsed = parseEnvelope(bytes);
    if (parsed.status !== "ok") return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", `persisted state is ${parsed.status}`, undefined, "envelope-integrity")] };
    const state = parsed.envelope.state;
    if (state.schemaVersion !== this.currentSchemaVersion) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "authority product-state schema is incompatible with this runtime", undefined, "schema-version")] };
    if (isDurableSynchronizationAuthorityStateV1(state)) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "v1 authority requires explicit backup/CAS migration to v1.1", undefined, "authority-v1-migration")] };
    if (!isDurableSynchronizationAuthorityState(state)) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", hasAuthorityMarker(state) ? "malformed v1.1 authority cannot be interpreted safely" : "legacy state lacks v1.1 semantic-authority metadata and must be migrated/reconstructed", undefined, hasAuthorityMarker(state) ? "authority-v1.1-malformed" : "legacy-migration")] };
    const issues = this.semanticValidator.validate(state);
    return issues.length ? { status: "recovery-required", issues } : { status: "trusted", state };
  }

  async saveAuthority(state: DurableSynchronizationAuthorityState, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration?: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.cas", "authority-save-start", {
      stateRevision: String(state.stateRevision),
      persistenceRevision: String(state.persistenceRevision),
      semanticGeneration: String(state.semanticGeneration),
      expectedRevision: String(expectedPersistenceRevision),
      ...(expectedSemanticGeneration ? { observedRevision: String(expectedSemanticGeneration) } : {}),
      operationCount: state.operationIntents.length,
      localCount: state.localTransactions.length,
      count: state.learnedRemoteBatches.length,
    });
    const result = await this.saveAuthorityCore(state, expectedPersistenceRevision, expectedSemanticGeneration);
    if (result.status === "saved") {
      const semanticChanged = String(result.semanticGeneration) !== String(state.semanticGeneration);
      emitStateRecoveryDiagnostic(this.diagnostics, "info", "state.cas", "authority-save-result", {
        commitStatus: "saved",
        persistenceRevision: String(result.persistenceRevision),
        semanticGeneration: String(result.semanticGeneration),
        semanticChanged,
      });
      if (semanticChanged) {
        emitStateRecoveryDiagnostic(this.diagnostics, "info", "state.authority", "semantic-generation-before", {
          persistenceRevision: String(state.persistenceRevision),
          semanticGeneration: String(state.semanticGeneration),
          semanticChanged: true,
        });
        emitStateRecoveryDiagnostic(this.diagnostics, "info", "state.authority", "semantic-generation-after", {
          persistenceRevision: String(result.persistenceRevision),
          semanticGeneration: String(result.semanticGeneration),
          semanticChanged: true,
        });
      }
    } else if (result.status === "stale-persistence") {
      emitStateRecoveryDiagnostic(this.diagnostics, "warn", "state.cas", "authority-save-stale-persistence", {
        commitStatus: result.status,
        expectedRevision: String(expectedPersistenceRevision),
        ...(result.actualPersistenceRevision ? { persistenceRevision: String(result.actualPersistenceRevision) } : {}),
      });
    } else if (result.status === "stale-semantic-authority") {
      emitStateRecoveryDiagnostic(this.diagnostics, "warn", "state.cas", "authority-save-stale-semantic-authority", {
        commitStatus: result.status,
        ...(expectedSemanticGeneration ? { semanticGeneration: String(expectedSemanticGeneration) } : {}),
        ...(result.actualSemanticGeneration ? { observedRevision: String(result.actualSemanticGeneration) } : {}),
      });
    } else {
      emitStateRecoveryDiagnostic(this.diagnostics, "warn", "state.cas", "authority-save-recovery-required", {
        commitStatus: result.status,
        ...(result.issues[0] ? { reason: result.issues[0].code } : {}),
      });
    }
    return result;
  }

  private async saveAuthorityCore(state: DurableSynchronizationAuthorityState, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration?: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    if (!this.storage.compareAndSwap) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "atomic compare-and-swap storage is required for authority writes", undefined, "persistence-cas")] };
    const currentBytes = await this.storage.read(); if (!currentBytes) return { status: "stale-persistence" };
    const parsed = parseEnvelope(currentBytes);
    if (parsed.status !== "ok" || !isDurableSynchronizationAuthorityState(parsed.envelope.state)) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "current state is not trusted v1.1 semantic authority", undefined, "authority-load")] };
    const current = parsed.envelope.state;
    const currentIssues = this.semanticValidator.validate(current); if (currentIssues.length) return { status: "recovery-required", issues: currentIssues };
    if (current.persistenceRevision !== expectedPersistenceRevision) return { status: "stale-persistence", actualPersistenceRevision: current.persistenceRevision };
    if (expectedSemanticGeneration && current.semanticGeneration !== expectedSemanticGeneration) return { status: "stale-semantic-authority", actualSemanticGeneration: current.semanticGeneration };
    if (state.authoritySchemaVersion !== 2 || state.vaultIdentity !== current.vaultIdentity || state.deviceIdentity !== current.deviceIdentity) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "authority save cannot change schema/vault/device identity", undefined, "identity-authority")] };

    const transitionIssues = durableRemoteBatchTransitionIssues(current, state);
    if (transitionIssues.length > 0) return { status: "recovery-required", issues: transitionIssues };

    const semanticChanged = !sameSemanticAuthority(current, state);
    const persistenceRevision = nextPersistenceRevision(current.persistenceRevision);
    const semanticGeneration = semanticChanged ? nextSemanticGeneration(current.semanticGeneration) : current.semanticGeneration;
    const replacement: DurableSynchronizationAuthorityState = { ...state, stateRevision: persistenceRevision, persistenceRevision, semanticGeneration };
    const replacementIssues = this.semanticValidator.validate(replacement); if (replacementIssues.length) return { status: "recovery-required", issues: replacementIssues };
    if (!await this.storage.compareAndSwap(currentBytes, serialize(replacement))) {
      const actual = await this.readCurrentAuthorityBestEffort();
      return actual ? { status: "stale-persistence", actualPersistenceRevision: actual.persistenceRevision } : { status: "stale-persistence" };
    }
    return { status: "saved", persistenceRevision, semanticGeneration };
  }

  async commitBaseTransition(transition: AuthoritativeBaseTransition, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "info", "state.authority", "base-transition-start", {
      classification: transition.kind,
      expectedRevision: String(expectedPersistenceRevision),
      semanticGeneration: String(expectedSemanticGeneration),
    });
    const result = await this.commitBaseTransitionCore(transition, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "info" : "warn", "state.authority", "base-transition-result", {
      classification: transition.kind,
      result: result.status,
      ...(result.status === "saved" ? { persistenceRevision: String(result.persistenceRevision), semanticGeneration: String(result.semanticGeneration) } : {}),
    });
    return result;
  }

  private async commitBaseTransitionCore(transition: AuthoritativeBaseTransition, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const loaded = await this.loadAuthority();
    if (loaded.status === "uninitialized") return { status: "stale-persistence" };
    if (loaded.status === "recovery-required") return { status: "recovery-required", issues: loaded.issues };
    const state = loaded.state;
    if (state.persistenceRevision !== expectedPersistenceRevision) return { status: "stale-persistence", actualPersistenceRevision: state.persistenceRevision };
    if (state.semanticGeneration !== expectedSemanticGeneration) return { status: "stale-semantic-authority", actualSemanticGeneration: state.semanticGeneration };
    let next: DurableSynchronizationAuthorityState;
    if (transition.kind === "verified-deletion") {
      const currentAuthority = state.baseAuthority.find(entry => entry.path === transition.authority.path);
      if (!currentAuthority || !exactBaseAuthorityMatches(transition.authority, { generation: state.semanticGeneration, path: currentAuthority.path, fingerprint: currentAuthority.fingerprint })) return { status: "stale-semantic-authority", actualSemanticGeneration: state.semanticGeneration };
      const prior = state.base.find(entry => entry.path === transition.authority.path);
      if (!prior) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "verified deletion references missing BASE entry", transition.authority.path, "deletion-authority")] };
      next = { ...state, base: state.base.filter(entry => entry.path !== transition.authority.path), baseAuthority: state.baseAuthority.filter(entry => entry.path !== transition.authority.path), remoteMappings: state.remoteMappings.filter(mapping => mapping.path !== transition.authority.path), tombstones: [...state.tombstones.filter(entry => entry.path !== transition.authority.path), { path: transition.authority.path, entityKind: prior.entityKind, deletedOn: "both", remoteObjectId: prior.remoteObjectId, sourceDeviceId: state.deviceIdentity }] };
    } else {
      const proof = transition.proof;
      if (proof.generation !== state.semanticGeneration) return { status: "stale-semantic-authority", actualSemanticGeneration: state.semanticGeneration };
      if (proof.kind === "file-common") {
        if (proof.canonicalContent.algorithm !== "sha256" || !isString(proof.canonicalContent.hash) || !Number.isSafeInteger(proof.canonicalContent.sizeBytes) || proof.canonicalContent.sizeBytes < 0) return { status: "recovery-required", issues: [issue("other-semantic-inconsistency", "file BASE healing lacks exact canonical SHA-256 authority", proof.path, "common-file-proof")] };
        next = { ...state, base: [...state.base.filter(entry => entry.path !== proof.path), { path: proof.path, entityKind: "file", localExisted: true, remoteExisted: true, content: { hash: proof.canonicalContent.hash, sizeBytes: proof.canonicalContent.sizeBytes, revision: String(proof.remoteRevision) }, remoteObjectId: proof.remoteObjectId }], baseAuthority: [...state.baseAuthority.filter(entry => entry.path !== proof.path), { path: proof.path, fingerprint: transition.nextFingerprint }], remoteMappings: [...state.remoteMappings.filter(mapping => mapping.path !== proof.path && mapping.remoteObjectId !== proof.remoteObjectId), { path: proof.path, remoteObjectId: proof.remoteObjectId, entityKind: "file" }], tombstones: state.tombstones.filter(entry => entry.path !== proof.path), pathConvergence: [...state.pathConvergence.filter(entry => entry.path !== proof.path), { path: proof.path, state: { status: "converged", generation: nextSemanticGeneration(state.semanticGeneration), baseFingerprint: transition.nextFingerprint } }] };
      } else if (proof.kind === "folder-common") {
        next = { ...state, base: [...state.base.filter(entry => entry.path !== proof.path), { path: proof.path, entityKind: "folder", localExisted: true, remoteExisted: true, remoteObjectId: proof.remoteObjectId }], baseAuthority: [...state.baseAuthority.filter(entry => entry.path !== proof.path), { path: proof.path, fingerprint: transition.nextFingerprint }], remoteMappings: [...state.remoteMappings.filter(mapping => mapping.path !== proof.path && mapping.remoteObjectId !== proof.remoteObjectId), { path: proof.path, remoteObjectId: proof.remoteObjectId, entityKind: "folder" }], tombstones: state.tombstones.filter(entry => entry.path !== proof.path), pathConvergence: [...state.pathConvergence.filter(entry => entry.path !== proof.path), { path: proof.path, state: { status: "converged", generation: nextSemanticGeneration(state.semanticGeneration), baseFingerprint: transition.nextFingerprint } }] };
      } else {
        const prior = state.base.find(entry => entry.path === proof.path);
        next = { ...state, base: state.base.filter(entry => entry.path !== proof.path), baseAuthority: state.baseAuthority.filter(entry => entry.path !== proof.path), remoteMappings: state.remoteMappings.filter(mapping => mapping.path !== proof.path), tombstones: prior ? [...state.tombstones.filter(entry => entry.path !== proof.path), { path: proof.path, entityKind: proof.entityKind, deletedOn: "both", remoteObjectId: prior.remoteObjectId, sourceDeviceId: state.deviceIdentity }] : state.tombstones, pathConvergence: state.pathConvergence.filter(entry => entry.path !== proof.path) };
      }
    }
    return this.saveAuthority(next, expectedPersistenceRevision, expectedSemanticGeneration);
  }

  async appendLearnedRemoteBatch(batch: DurableRemoteChangeBatch, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "info", "state.authority", "remote-batch-learn-start", {
      batchId: String(batch.checkpoint.batchId),
      changeCount: batch.changes.length,
      cursorPresent: true,
      expectedRevision: String(expectedPersistenceRevision),
      semanticGeneration: String(expectedSemanticGeneration),
    });
    const loaded = await this.loadAuthority();
    if (loaded.status !== "trusted")
      return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    if (loaded.state.persistenceRevision !== expectedPersistenceRevision)
      return { status: "stale-persistence", actualPersistenceRevision: loaded.state.persistenceRevision };
    if (loaded.state.semanticGeneration !== expectedSemanticGeneration)
      return { status: "stale-semantic-authority", actualSemanticGeneration: loaded.state.semanticGeneration };

    const existing = loaded.state.learnedRemoteBatches.find(
      item => item.checkpoint.batchId === batch.checkpoint.batchId);
    if (existing && !durableRemoteChangeBatchSemanticallyEquivalent(existing, batch))
      return { status: "recovery-required", issues: [issue(
        "ingestion-checkpoint-inconsistent",
        "duplicate remote batch ID has incompatible checkpoint or change contents",
        undefined,
        "remote-ingestion",
      )] };

    if (existing) {
      // Exact semantic replay is already durable, but it is idempotent only
      // when its terminal token is current or provably lies on the same
      // retained cursor chain. Never accept an unrelated canonical cursor.
      const canonicalCursor = loaded.state.changeCursor;
      if (!canonicalCursor)
        return { status: "recovery-required", issues: [issue(
          "ingestion-checkpoint-inconsistent",
          "idempotent learned-batch replay requires a canonical cursor",
          undefined,
          "remote-ingestion",
        )] };
      const history = inspectDurableCursorHistory(loaded.state.learnedRemoteBatches, canonicalCursor);
      const related = canonicalCursor === existing.checkpoint.terminalStartToken
        || (history.status === "valid" && (
          durableCursorCanAdvance(loaded.state.learnedRemoteBatches, canonicalCursor, existing.checkpoint.terminalStartToken)
          || durableCursorCanAdvance(loaded.state.learnedRemoteBatches, existing.checkpoint.terminalStartToken, canonicalCursor)
        ));
      if (!related)
        return { status: "recovery-required", issues: [issue(
          "ingestion-checkpoint-inconsistent",
          "idempotent learned-batch replay is unrelated to the canonical cursor",
          undefined,
          "remote-ingestion",
        )] };
      return {
        status: "saved",
        persistenceRevision: loaded.state.persistenceRevision,
        semanticGeneration: loaded.state.semanticGeneration,
      };
    }

    const bootstrapCursor = loaded.state.changeCursor === undefined
      && loaded.state.learnedRemoteBatches.length === 0;
    if (!bootstrapCursor && loaded.state.changeCursor !== batch.checkpoint.startingToken)
      return { status: "recovery-required", issues: [issue(
        "ingestion-checkpoint-inconsistent",
        "new learned batch does not begin at the canonical cursor",
        undefined,
        "remote-ingestion",
      )] };

    const proposed = appendDurableRemoteChangeBatch(loaded.state.learnedRemoteBatches, {
      ...batch,
      checkpoint: { ...batch.checkpoint, persistenceRevision: loaded.state.persistenceRevision },
    });
    const history = inspectDurableCursorHistory(
      proposed,
      loaded.state.changeCursor ?? batch.checkpoint.startingToken,
    );
    if (history.status !== "valid")
      return { status: "recovery-required", issues: [issue(
        "ingestion-checkpoint-inconsistent",
        `new learned batch would create invalid cursor history (${history.reason})`,
        undefined,
        "remote-ingestion",
      )] };

    const nextCursor = batch.checkpoint.terminalStartToken;
    const result = await this.saveAuthority({
      ...loaded.state,
      learnedRemoteBatches: proposed,
      changeCursor: nextCursor,
    }, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "info" : "warn", "state.authority", "remote-batch-learn-result", {
      batchId: String(batch.checkpoint.batchId),
      changeCount: batch.changes.length,
      cursorPresent: true,
      result: result.status,
      ...(result.status === "saved" ? {
        persistenceRevision: String(result.persistenceRevision),
        semanticGeneration: String(result.semanticGeneration),
        semanticChanged: String(result.semanticGeneration) !== String(expectedSemanticGeneration),
      } : {}),
    });
    return result;
  }

  async recordRemoteBatchReduction(batchId: RemoteIngestionBatchId, durableFactRefs: readonly string[], complete: boolean, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.authority", "remote-batch-reduction-start", { batchId: String(batchId), count: durableFactRefs.length, classification: complete ? "complete" : "partial", expectedRevision: String(expectedPersistenceRevision), semanticGeneration: String(expectedSemanticGeneration) });
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    if (!loaded.state.learnedRemoteBatches.some(batch => batch.checkpoint.batchId === batchId)) return { status: "recovery-required", issues: [issue("ingestion-checkpoint-inconsistent", "cannot reduce a remote batch that is not durably learned", undefined, "remote-ingestion")] };
    const result = await this.saveAuthority({ ...loaded.state, learnedRemoteReductions: [...loaded.state.learnedRemoteReductions.filter(entry => entry.batchId !== batchId), { batchId, durableFactRefs: [...durableFactRefs], complete }] }, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "debug" : "warn", "state.authority", "remote-batch-reduction-result", { batchId: String(batchId), count: durableFactRefs.length, classification: complete ? "complete" : "partial", result: result.status });
    return result;
  }
  async retireLearnedRemoteBatch(batchId: RemoteIngestionBatchId, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "debug", "state.authority", "remote-batch-retirement-start", { batchId: String(batchId), expectedRevision: String(expectedPersistenceRevision), semanticGeneration: String(expectedSemanticGeneration) });
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    const batch = loaded.state.learnedRemoteBatches.find(item => item.checkpoint.batchId === batchId); if (!batch) return this.saveAuthority(loaded.state, expectedPersistenceRevision, expectedSemanticGeneration);
    const reduction = loaded.state.learnedRemoteReductions.find(item => item.batchId === batchId);
    if (!reduction?.complete || (batch.changes.length > 0 && reduction.durableFactRefs.length === 0)) return { status: "recovery-required", issues: [issue("ingestion-checkpoint-inconsistent", "remote batch cannot retire until every needed fact is durably reduced", undefined, "remote-ingestion-retirement")] };
    const result = await this.saveAuthority({ ...loaded.state, learnedRemoteBatches: loaded.state.learnedRemoteBatches.filter(item => item.checkpoint.batchId !== batchId), learnedRemoteReductions: loaded.state.learnedRemoteReductions.filter(item => item.batchId !== batchId) }, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "info" : "warn", "state.authority", "remote-batch-retirement-result", { batchId: String(batchId), result: result.status, cursorPresent: loaded.state.changeCursor !== undefined });
    return result;
  }

  async persistOperationIntent(intent: RecoverableOperationIntentV1_1, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    emitStateRecoveryDiagnostic(this.diagnostics, "info", "recovery.durable", "operation-intent-persist-start", { operationId: String(intent.operationId), intentId: String(intent.intentId), count: intent.effects.length, semanticGeneration: String(intent.semanticAuthority.generation), expectedRevision: String(expectedPersistenceRevision) });
    const result = await this.persistOperationIntentCore(intent, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "info" : "warn", "recovery.durable", "operation-intent-persist-result", { operationId: String(intent.operationId), intentId: String(intent.intentId), count: intent.effects.length, semanticGeneration: String(intent.semanticAuthority.generation), result: result.status, ...(result.status === "stale-semantic-authority" ? { reason: "persisted durable intent belongs to stale semantic generation" } : {}) });
    return result;
  }

  private async persistOperationIntentCore(intent: RecoverableOperationIntentV1_1, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    if (intent.semanticAuthority.generation !== expectedSemanticGeneration) return { status: "stale-semantic-authority", actualSemanticGeneration: loaded.state.semanticGeneration };
    if (loaded.state.operationIntents.some(existing => existing.operationId === intent.operationId)) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", "operation intent already exists", undefined, "journal-identity")] };
    const candidate = { ...loaded.state, operationIntents: [...loaded.state.operationIntents, intent] };
    const candidateIssues = this.semanticValidator.validate(candidate); if (candidateIssues.length) return { status: "recovery-required", issues: candidateIssues };
    return this.saveAuthority(candidate, expectedPersistenceRevision, expectedSemanticGeneration);
  }

  private replaceEffect(intent: RecoverableOperationIntentV1_1, effectId: string, replacement: RecoverableMutationEffectV1_1): RecoverableOperationIntentV1_1 {
    if (intent.logicalKind === "single-effect") return { ...intent, effects: [replacement] };
    const mapped = intent.effects.map(effect => effect.effectId === effectId ? replacement : effect);
    const first = mapped[0]; const second = mapped[1];
    if (!first || !second) throw new Error("clean-text-merge lost required durable effects");
    return { ...intent, effects: [first, second, ...mapped.slice(2)] };
  }

  async advanceOperationEffect(operationId: RecoverableOperationIntentV1_1["operationId"], effectId: string, stage: RecoverableMutationEffectV1_1["stage"], verificationEvidenceRef: string | undefined, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const result = await this.advanceOperationEffectCore(operationId, effectId, stage, verificationEvidenceRef, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "debug" : "warn", "recovery.durable", "operation-effect-stage-transition-result", { operationId: String(operationId), effectId, toStage: stage, semanticGeneration: String(expectedSemanticGeneration), result: result.status });
    return result;
  }

  private async advanceOperationEffectCore(operationId: RecoverableOperationIntentV1_1["operationId"], effectId: string, stage: RecoverableMutationEffectV1_1["stage"], verificationEvidenceRef: string | undefined, expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    const intent = loaded.state.operationIntents.find(item => item.operationId === operationId); if (!intent) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", "operation effect cannot advance without durable intent", undefined, "journal-reference")] };
    const currentEffect = intent.effects.find(effect => effect.effectId === effectId); if (!currentEffect) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", "operation effect ID is not durable", undefined, "journal-reference")] };
    emitStateRecoveryDiagnostic(this.diagnostics, "debug", "recovery.durable", "operation-effect-stage-transition-start", { operationId: String(operationId), intentId: String(intent.intentId), effectId, fromStage: currentEffect.stage, toStage: stage, semanticGeneration: String(intent.semanticAuthority.generation) });
    const from = stages.indexOf(currentEffect.stage); const to = stages.indexOf(stage);
    const legalDirectVerification = currentEffect.stage === "dispatch-authorized" && stage === "effect-verified";
    const legalUnknownRecovery = currentEffect.stage === "outcome-unknown" && stage === "effect-verified";
    if (to < from || (to > from + 1 && !legalDirectVerification && !legalUnknownRecovery)) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", `illegal effect-stage transition ${currentEffect.stage}->${stage}`, undefined, "journal-stage-order")] };
    const proof = verificationEvidenceRef ?? currentEffect.verificationEvidenceRef;
    if ((stage === "effect-verified" || stage === "state-committed") && !isString(proof)) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", "verified/committed effect transition requires durable verification evidence", undefined, "journal-verification")] };
    const replacement: RecoverableMutationEffectV1_1 = { ...currentEffect, stage, ...(proof ? { verificationEvidenceRef: proof } : {}) };
    const updatedIntent = this.replaceEffect(intent, effectId, replacement);
    return this.saveAuthority({ ...loaded.state, operationIntents: loaded.state.operationIntents.map(item => item.operationId === operationId ? updatedIntent : item) }, expectedPersistenceRevision, expectedSemanticGeneration);
  }

  async garbageCollectCompletedOperation(operationId: RecoverableOperationIntentV1_1["operationId"], expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const result = await this.garbageCollectCompletedOperationCore(operationId, expectedPersistenceRevision, expectedSemanticGeneration);
    emitStateRecoveryDiagnostic(this.diagnostics, result.status === "saved" ? "info" : "warn", "recovery.durable", "operation-intent-retirement-result", { operationId: String(operationId), semanticGeneration: String(expectedSemanticGeneration), result: result.status });
    return result;
  }

  private async garbageCollectCompletedOperationCore(operationId: RecoverableOperationIntentV1_1["operationId"], expectedPersistenceRevision: PersistenceRevision, expectedSemanticGeneration: SemanticStateGeneration): Promise<SynchronizationAuthoritySaveResult> {
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return loaded.status === "uninitialized" ? { status: "stale-persistence" } : { status: "recovery-required", issues: loaded.issues };
    const intent = loaded.state.operationIntents.find(item => item.operationId === operationId);
    if (!intent || !recoverableOperationV1_1IsComplete(intent)) return { status: "recovery-required", issues: [issue("journal-reference-incomplete", "operation journal can be collected only after every effect is state-committed", undefined, "journal-gc")] };
    return this.saveAuthority({ ...loaded.state, operationIntents: loaded.state.operationIntents.filter(item => item.operationId !== operationId) }, expectedPersistenceRevision, expectedSemanticGeneration);
  }

  async restartRecoveryDirectives(): Promise<readonly { operationId: RecoverableOperationIntentV1_1["operationId"]; effectId: string; directive: RestartRecoveryDirective }[]> {
    const loaded = await this.loadAuthority(); if (loaded.status !== "trusted") return [];
    return loaded.state.operationIntents.flatMap(intent => recoverableOperationV1_1RestartRecoveryDirectives(intent).map(entry => ({ operationId: intent.operationId, ...entry })));
  }

  async createRecoveryBackup(): Promise<StateBackupReceipt> {
    const bytes = await this.storage.read(); const backupId = await this.storage.backup(bytes ?? new Uint8Array()); let sourceRevision: StateRevision | undefined;
    if (bytes) { const parsed = parseEnvelope(bytes); if (parsed.status === "ok") sourceRevision = parsed.envelope.state.stateRevision; }
    return { backupId, ...(sourceRevision ? { sourceRevision } : {}) };
  }

  async replaceRecoveryState(state: TrustedSynchronizationState, context: StateLoadContext): Promise<RecoveryReplacementResult> {
    if (!validateLegacyStateShape(state) || state.schemaVersion !== this.currentSchemaVersion) return { status: "recovery-required", reason: "recovery candidate is not valid trusted state" };
    if (hasAuthorityMarker(state) && state.authoritySchemaVersion === 2 && (!isDurableSynchronizationAuthorityState(state) || this.semanticValidator.validate(state).length > 0)) return { status: "recovery-required", reason: "recovery candidate has v1.1 semantic contradictions" };
    // Corrupt source bytes cannot authenticate their own pairing. An explicit
    // device+vault fence must match the candidate before any backup or CAS.
    if (!context.expectedVaultIdentity || !context.expectedDeviceIdentity)
      return { status: "recovery-required", reason: "recovery replacement requires explicit vault and device identity fences" };
    if (state.vaultIdentity !== context.expectedVaultIdentity || state.deviceIdentity !== context.expectedDeviceIdentity)
      return { status: "recovery-required", reason: "recovery candidate does not match the expected pairing identity" };
    if (!this.storage.compareAndSwap) return { status: "recovery-required", reason: "atomic compare-and-swap storage is required for recovery replacement" };
    const source = await this.storage.read();
    // A readable envelope with a different pairing is not corrupt-state
    // authority for this device. Never use recovery to take over that pairing.
    if (source) {
      const existing = parseEnvelope(source);
      if (existing.status === "ok" &&
          (existing.envelope.state.vaultIdentity !== context.expectedVaultIdentity ||
           existing.envelope.state.deviceIdentity !== context.expectedDeviceIdentity))
        return { status: "recovery-required", reason: "persisted pairing identity differs from recovery target" };
    }
    const loaded = await this.load(context);
    if (loaded.status !== "recovery-required") return { status: "not-recovery", reason: "current persisted state is not in a recovery condition" };
    const backupId = await this.storage.backup(source ?? new Uint8Array()); let sourceRevision: StateRevision | undefined;
    if (source) { const parsed = parseEnvelope(source); if (parsed.status === "ok") sourceRevision = parsed.envelope.state.stateRevision; }
    const backup: StateBackupReceipt = { backupId, ...(sourceRevision ? { sourceRevision } : {}) };
    if (!await this.storage.compareAndSwap(source, serialize(state as PersistedState))) return { status: "concurrent-change", reason: "state changed after recovery backup; replacement refused", backup };
    return { status: "replaced", backup, stateRevision: state.stateRevision };
  }

  async assessMigration(targetSchemaVersion: number): Promise<StateMigrationAssessment> {
    const bytes = await this.storage.read(); if (!bytes) return { status: "compatible", toVersion: targetSchemaVersion };
    const parsed = parseEnvelope(bytes); if (parsed.status !== "ok") return { status: "incompatible", toVersion: targetSchemaVersion };
    const fromVersion = parsed.envelope.state.schemaVersion;
    if (fromVersion === targetSchemaVersion) return { status: "compatible", fromVersion, toVersion: targetSchemaVersion };
    if (fromVersion < targetSchemaVersion) return { status: "migration-required", fromVersion, toVersion: targetSchemaVersion };
    return { status: "incompatible", fromVersion, toVersion: targetSchemaVersion };
  }

  async migrate(targetSchemaVersion: number, migration: StateMigration): Promise<{ status: "migrated"; backup: StateBackupReceipt } | { status: "incompatible" | "recovery-required"; reason: string }> {
    const assessment = await this.assessMigration(targetSchemaVersion);
    if (assessment.status === "incompatible") return { status: "incompatible", reason: "state cannot be safely migrated to the requested schema" };
    if (assessment.status === "compatible") return { status: "incompatible", reason: "migration is not required" };
    const loadedBytes = await this.storage.read(); if (!loadedBytes) return { status: "recovery-required", reason: "state disappeared before migration" };
    const parsed = parseEnvelope(loadedBytes); if (parsed.status !== "ok") return { status: "recovery-required", reason: `state became ${parsed.status}` };
    const backup = await this.createRecoveryBackup(); const migrated = migration(parsed.envelope.state, targetSchemaVersion);
    if (!validateLegacyStateShape(migrated) || migrated.schemaVersion !== targetSchemaVersion) return { status: "recovery-required", reason: "migration produced invalid target state" };
    const replacement = serialize(migrated as PersistedState);
    if (this.storage.compareAndSwap) { if (!await this.storage.compareAndSwap(loadedBytes, replacement)) return { status: "recovery-required", reason: "state changed concurrently during migration; migration was not committed" }; }
    else await this.storage.write(replacement);
    return { status: "migrated", backup };
  }

  async migrateToAuthority(targetSchemaVersion: number, rebuild: AuthorityStateMigration): Promise<{ status: "migrated"; backup: StateBackupReceipt } | { status: "recovery-required"; reason: string }> {
    if (!this.storage.compareAndSwap) return { status: "recovery-required", reason: "authority migration requires atomic compare-and-swap storage" };
    const source = await this.storage.read(); if (!source) return { status: "recovery-required", reason: "state disappeared before authority migration" };
    const parsed = parseEnvelope(source); if (parsed.status !== "ok") return { status: "recovery-required", reason: `state is ${parsed.status}` };
    const backupId = await this.storage.backup(source); const backup: StateBackupReceipt = { backupId, sourceRevision: parsed.envelope.state.stateRevision };
    const candidate = rebuild(parsed.envelope.state, targetSchemaVersion);
    if (!isDurableSynchronizationAuthorityState(candidate) || candidate.schemaVersion !== targetSchemaVersion) return { status: "recovery-required", reason: "authority migration did not reconstruct the required v1.1 durable authority schema" };
    const issues = this.semanticValidator.validate(candidate); if (issues.length) return { status: "recovery-required", reason: `authority migration remains semantically inconsistent: ${issues.map(item => item.code).join(",")}` };
    if (!await this.storage.compareAndSwap(source, serialize(candidate))) return { status: "recovery-required", reason: "state changed concurrently after migration backup; migration was not committed" };
    return { status: "migrated", backup };
  }

  /** Explicit backup-first, CAS-bound upgrade of the historical v1 authority document. */
  async migrateAuthorityV1ToV1_1(): Promise<AuthorityV1MigrationResult> {
    if (!this.storage.compareAndSwap) return { status: "recovery-required", reason: "v1 authority migration requires atomic compare-and-swap storage" };
    const sourceBytes = await this.storage.read(); if (!sourceBytes) return { status: "recovery-required", reason: "authority state is missing" };
    const parsed = parseEnvelope(sourceBytes); if (parsed.status !== "ok") return { status: "recovery-required", reason: `authority state is ${parsed.status}` };
    if (isDurableSynchronizationAuthorityState(parsed.envelope.state)) return { status: "not-required", reason: "authority is already v1.1" };
    if (!isDurableSynchronizationAuthorityStateV1(parsed.envelope.state)) return { status: "recovery-required", reason: "persisted state is not a valid v1 authority document" };
    const source = parsed.envelope.state;
    const backupId = await this.storage.backup(sourceBytes); const backup: StateBackupReceipt = { backupId, sourceRevision: source.stateRevision };
    const persistenceRevision = nextPersistenceRevision(source.persistenceRevision);
    const candidate: DurableSynchronizationAuthorityState = {
      ...source,
      authoritySchemaVersion: 2,
      stateRevision: persistenceRevision,
      persistenceRevision,
      semanticGeneration: source.semanticGeneration,
      operationIntents: source.operationIntents,
    };
    const issues = this.semanticValidator.validate(candidate); if (issues.length) return { status: "recovery-required", reason: `v1 authority cannot migrate safely: ${issues.map(item => item.code).join(",")}` };
    if (!await this.storage.compareAndSwap(sourceBytes, serialize(candidate))) return { status: "recovery-required", reason: "authority changed concurrently after migration backup; migration was not committed" };
    return { status: "migrated", backup, persistenceRevision, semanticGeneration: candidate.semanticGeneration };
  }

  async exportDiagnosticState(): Promise<Uint8Array> {
    const bytes = await this.storage.read(); if (!bytes) return encoder.encode(JSON.stringify({ status: "uninitialized" }));
    const parsed = parseEnvelope(bytes); if (parsed.status !== "ok") return encoder.encode(JSON.stringify({ status: "recovery-required", reason: parsed.status }));
    const state = parsed.envelope.state;
    const authority = isDurableSynchronizationAuthorityState(state) ? { authoritySchemaVersion: state.authoritySchemaVersion, persistenceRevision: state.persistenceRevision, semanticGeneration: state.semanticGeneration, learnedRemoteBatchCount: state.learnedRemoteBatches.length, pendingAuthorityOperationCount: state.operationIntents.filter(intent => !recoverableOperationV1_1IsComplete(intent)).length, localTransactionCount: state.localTransactions.length } : isDurableSynchronizationAuthorityStateV1(state) ? { authoritySchemaVersion: 1, authorityV1MigrationRequired: true, pendingAuthorityOperationCount: state.operationIntents.length } : { authorityMigrationRequired: true };
    return encoder.encode(JSON.stringify({ schemaVersion: state.schemaVersion, stateRevision: state.stateRevision, vaultIdentity: state.vaultIdentity, deviceIdentity: state.deviceIdentity, base: state.base.map(entry => ({ path: entry.path, entityKind: entry.entityKind, localExisted: entry.localExisted, remoteExisted: entry.remoteExisted, contentEvidence: entry.content, remoteObjectId: entry.remoteObjectId })), remoteMappings: state.remoteMappings, tombstones: state.tombstones, changeCursor: state.changeCursor, operations: state.operations, knownDevices: state.knownDevices, ...authority }));
  }

  private async readCurrentAuthorityBestEffort(): Promise<DurableSynchronizationAuthorityState | undefined> {
    const bytes = await this.storage.read(); if (!bytes) return undefined;
    const parsed = parseEnvelope(bytes); return parsed.status === "ok" && isDurableSynchronizationAuthorityState(parsed.envelope.state) ? parsed.envelope.state : undefined;
  }
}

export function createInitialTrustedState(values: { stateRevision: StateRevision; vaultIdentity: VaultIdentity; deviceIdentity: DeviceIdentity; schemaVersion?: number }): TrustedSynchronizationState {
  return { schemaVersion: values.schemaVersion ?? 1, stateRevision: values.stateRevision, vaultIdentity: values.vaultIdentity, deviceIdentity: values.deviceIdentity, base: [], remoteMappings: [], tombstones: [], operations: [], knownDevices: [{ deviceId: values.deviceIdentity, stale: false }] };
}

export function createInitialAuthorityState(values: { persistenceRevision: PersistenceRevision; semanticGeneration: SemanticStateGeneration; vaultIdentity: VaultIdentity; deviceIdentity: DeviceIdentity; schemaVersion?: number }): DurableSynchronizationAuthorityState {
  return { ...createInitialTrustedState({ stateRevision: values.persistenceRevision, vaultIdentity: values.vaultIdentity, deviceIdentity: values.deviceIdentity, schemaVersion: values.schemaVersion }), authoritySchemaVersion: 2, persistenceRevision: values.persistenceRevision, semanticGeneration: values.semanticGeneration, learnedRemoteBatches: [], learnedRemoteReductions: [], pathConvergence: [], operationIntents: [], localTransactions: [] as readonly LocalMutationTransaction[], baseAuthority: [] };
}

/** Test/migration fixture helper representing the exact historical v1 durable authority shape. */
export function createInitialAuthorityStateV1(values: { persistenceRevision: PersistenceRevision; semanticGeneration: SemanticStateGeneration; vaultIdentity: VaultIdentity; deviceIdentity: DeviceIdentity; schemaVersion?: number }): DurableSynchronizationAuthorityStateV1 {
  return { ...createInitialTrustedState({ stateRevision: values.persistenceRevision, vaultIdentity: values.vaultIdentity, deviceIdentity: values.deviceIdentity, schemaVersion: values.schemaVersion }), authoritySchemaVersion: 1, persistenceRevision: values.persistenceRevision, semanticGeneration: values.semanticGeneration, learnedRemoteBatches: [], learnedRemoteReductions: [], pathConvergence: [], operationIntents: [] as readonly RecoverableOperationIntent[], localTransactions: [] as readonly LocalMutationTransaction[], baseAuthority: [] };
}

/**
 * D339-02: prepare, but DO NOT persist, the canonical authority half of an
 * inventory publication. The caller must commit the returned bytes together
 * with the inventory generation/control pointer in ONE multi-store IDB txn.
 * This helper shares the existing checksum and semantic-generation rules.
 */
export type InventoryAuthorityPublicationResult =
  | { readonly status: "prepared"; readonly replacement: Uint8Array;
      readonly persistenceRevision: PersistenceRevision; readonly semanticGeneration: SemanticStateGeneration }
  | { readonly status: "stale" | "recovery-required"; readonly reason: string };

export function prepareInventoryAuthorityPublication(
  currentBytes: Uint8Array | undefined,
  expected: {
    readonly persistenceRevision: PersistenceRevision;
    readonly semanticGeneration: SemanticStateGeneration;
    readonly canonicalCursor: import("../contracts").ChangeCursor | null;
    readonly terminalCursor: import("../contracts").ChangeCursor;
    readonly mode: "baseline" | "incremental";
    readonly learnedBatch?: DurableRemoteChangeBatch;
  },
): InventoryAuthorityPublicationResult {
  if (!currentBytes) return { status: "recovery-required", reason: "missing-trusted-canonical-state" };
  const parsed = parseEnvelope(currentBytes);
  if (parsed.status !== "ok" || !isDurableSynchronizationAuthorityState(parsed.envelope.state))
    return { status: "recovery-required", reason: "untrusted-canonical-authority-envelope" };
  const state = parsed.envelope.state;
  if (state.schemaVersion !== 1)
    return { status: "recovery-required", reason: "unsupported-authority-product-schema" };
  if (new DurableSemanticStateValidator().validate(state).length !== 0)
    return { status: "recovery-required", reason: "invalid-canonical-authority" };
  if (state.persistenceRevision !== expected.persistenceRevision ||
      state.semanticGeneration !== expected.semanticGeneration ||
      (state.changeCursor ?? null) !== expected.canonicalCursor)
    return { status: "stale", reason: "authority-persistence-semantic-or-cursor-raced" };
  if (state.operationIntents.some(intent => !recoverableOperationV1_1IsComplete(intent)))
    return { status: "recovery-required", reason: "unresolved-durable-intent-blocks-inventory-publication" };
  if (expected.mode === "baseline" && state.learnedRemoteBatches.length > 0)
    return { status: "recovery-required", reason: "unreduced-legacy-changes-block-baseline-publication" };
  if (expected.mode === "incremental") {
    const batch = expected.learnedBatch;
    if (!batch || batch.checkpoint.startingToken !== expected.canonicalCursor ||
        batch.checkpoint.terminalStartToken !== expected.terminalCursor ||
        batch.checkpoint.persistenceRevision !== state.persistenceRevision ||
        state.learnedRemoteBatches.some(old => old.checkpoint.batchId === batch.checkpoint.batchId))
      return { status: "recovery-required", reason: "missing-duplicate-or-discontinuous-learned-batch" };
  } else if (expected.learnedBatch) {
    // This is not a legacy backlog or an unproved cursor advance: the
    // verified full-scan reader has fixed its start and terminal horizons to
    // the exact terminal token of this durably supplied complete Changes batch.
    // The caller commits BOTH the new inventory pointer and this batch under
    // the same authoritative CAS; if either fails, the transaction aborts.
    const batch = expected.learnedBatch;
    if (expected.canonicalCursor === null ||
        batch.checkpoint.startingToken !== expected.canonicalCursor ||
        batch.checkpoint.terminalStartToken !== expected.terminalCursor ||
        batch.checkpoint.persistenceRevision !== state.persistenceRevision ||
        batch.checkpoint.status !== "learned")
      return { status: "recovery-required", reason: "baseline-Changes-edge-not-contiguous-or-trusted" };
  }
  const learnedRemoteBatches = expected.learnedBatch
    ? appendDurableRemoteChangeBatch(state.learnedRemoteBatches, expected.learnedBatch)
    : state.learnedRemoteBatches;
  const pending: DurableSynchronizationAuthorityState = {
    ...state, changeCursor: expected.terminalCursor, learnedRemoteBatches,
  };
  const issues = new DurableSemanticStateValidator().validate(pending);
  if (issues.length) return { status: "recovery-required", reason: "candidate-authority-semantic-inconsistency" };
  const semanticGeneration = sameSemanticAuthority(state, pending)
    ? state.semanticGeneration : nextSemanticGeneration(state.semanticGeneration);
  const persistenceRevision = nextPersistenceRevision(state.persistenceRevision);
  // Inventory publication is an atomic semantic CAS too. Carry forward only
  // already state-committed journals and unchanged BASE convergence, exactly
  // as the production authority adapter does. Unresolved intents were refused
  // above; never grant a pending effect authority under a newer generation.
  const carried = semanticGeneration === state.semanticGeneration ? pending :
    rebaseConvergenceGeneration(rebaseCompletedIntentSemanticAuthority(pending, semanticGeneration), semanticGeneration);
  const replacement: DurableSynchronizationAuthorityState = {
    ...carried, stateRevision: persistenceRevision, persistenceRevision, semanticGeneration,
  };
  if (new DurableSemanticStateValidator().validate(replacement).length)
    return { status: "recovery-required", reason: "candidate-authority-transition-invalid" };
  return { status: "prepared", replacement: serialize(replacement),
    persistenceRevision, semanticGeneration };
}

/** Read-only integrity-checked authority fence for a versioned inventory snapshot. */
export function inspectInventoryAuthorityFence(bytes: Uint8Array | undefined):
  | { readonly status: "trusted"; readonly vaultIdentity: VaultIdentity;
      readonly deviceIdentity: DeviceIdentity; readonly persistenceRevision: PersistenceRevision;
      readonly semanticGeneration: SemanticStateGeneration;
      readonly canonicalCursor: import("../contracts").ChangeCursor | null;
      readonly unresolvedEffects: boolean }
  | { readonly status: "recovery-required"; readonly reason: string } {
  if (!bytes) return { status: "recovery-required", reason: "canonical-state-missing" };
  const parsed = parseEnvelope(bytes);
  if (parsed.status !== "ok" || !isDurableSynchronizationAuthorityState(parsed.envelope.state))
    return { status: "recovery-required", reason: "untrusted-canonical-envelope" };
  const state = parsed.envelope.state;
  if (state.schemaVersion !== 1)
    return { status: "recovery-required", reason: "unsupported-authority-product-schema" };
  if (new DurableSemanticStateValidator().validate(state).length !== 0)
    return { status: "recovery-required", reason: "canonical-semantic-invalid" };
  return { status: "trusted", vaultIdentity: state.vaultIdentity, deviceIdentity: state.deviceIdentity,
    persistenceRevision: state.persistenceRevision, semanticGeneration: state.semanticGeneration,
    canonicalCursor: state.changeCursor ?? null,
    unresolvedEffects: state.operationIntents.some(intent => !recoverableOperationV1_1IsComplete(intent)) };
}
