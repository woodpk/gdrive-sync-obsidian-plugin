/** Immutable, allowlisted test-only artifacts for S09A's existing Windows
 * validation plugin and its separately published BRAT iOS prerelease.
 * These are SHA-256 digests of actual release bytes, not mutable version claims.
 * Defined in the S09A test-battery layer; production and generic live-device
 * agents do not own release-specific artifact allowlists.
 */
export const S09A_VALIDATION_ARTIFACTS = Object.freeze({
  sourceCommit: "2bf51ca15aec9c752e3ac7769fcf3ac237df99df",
  artifactSha256: "90508d2ff89140ee6a1af2c4190ecb0e93b265a62f92b8c02d6b5523e75721f7",
  windowsManifestSha256: "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
  iosManifestSha256: "1788bcaa4a9dd05d22ec03b0ba56bd3a72d4fa4541e2e5ec74c1a43253ce54a5",
  iosReleaseTag: "0.1.20-bvp.1",
});

/** Current staged pair, measured by PHX-CI run
 * 90e35fe3-440d-4c14-965e-bed16a939706. Deployment is a separate gate.
 * The superseded bvp.4 pair remains in its immutable original source and
 * evidence; it is no longer eligible for current resolution or dispatch.
 * Keep the original October pair immutable for historical evidence.
 */
export const S09A_CURRENT_VALIDATION_ARTIFACTS = Object.freeze({
  sourceCommit: "56df854f99a732b847dae7d12199abd2d761e293",
  artifactSha256: "fbe69025c28f1a4364bd37c5f2a010f437a0d96da0ba9d169677840244bb90ae",
  windowsManifestSha256: "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
  iosManifestSha256: "fedea626293ec1d096e81fedc9d85ad8a8a653e7cb3c0ae6867034988aba276b",
  iosReleaseTag: "0.1.20-bvp.5",
  windowsIdentitySha256: "d87a791b57e83982f1f27099207d608a7aa70144109b78a9473530157845b45e",
  iosIdentitySha256: "6bd31ca12bb7599d5ad3539b9ac727a9ced15dbab6a203025aca15e4660a44b1",
});
export function resolveS09AValidationArtifacts(source: unknown, artifact: unknown, windowsManifest: unknown) {
  return [S09A_VALIDATION_ARTIFACTS, S09A_CURRENT_VALIDATION_ARTIFACTS].find(pair =>
    pair.sourceCommit === source && pair.artifactSha256 === artifact &&
    pair.windowsManifestSha256 === windowsManifest);
}
export function isCurrentS09AArtifact(source: unknown, artifact: unknown): boolean {
  return source === S09A_CURRENT_VALIDATION_ARTIFACTS.sourceCommit &&
    artifact === S09A_CURRENT_VALIDATION_ARTIFACTS.artifactSha256;
}
// Only these controller-side paths may change after the validation bytes were
// staged. Both live and immutable-publication readers must also prove ancestry.
const currentControllerFiles = new Set([
  "test-platform/test/batteries/s09a-validation-artifacts.ts",
  "test-platform/test/batteries/phxci-physical-bridge.ts",
  "test-platform/test/batteries/run-live-battery.ts",
  "test-platform/test/s09a-physical-dual-bridge.test.ts",
  "dev/scripts/Invoke-PHXCI-S09-WindowsRelayCorrection.ps1",
  "dev/scripts/Invoke-PHXCI-S09A-Deploy.ps1",
  "dev/planning/02-workstreams/WS-07-brain-verification-platform/tasks/bvp-powershell-ts-exports-part2-20261024.json",
  "dev/state/current-state.yaml",
  "dev/_ca-output.md",
  "dev/_ca-output.json",
]);
export function currentS09AControllerPathsAllowed(paths: readonly string[]): boolean {
  return paths.every(p => !p.includes("..") && !p.includes("\\") &&
    (currentControllerFiles.has(p) ||
      /^dev\/test-results\/[a-f0-9-]{36}\/[A-Za-z0-9_.\/-]+$/.test(p) ||
      /^dev\/planning\/02-workstreams\/WS-07-brain-verification-platform\/tasks\/s09\/[A-Za-z0-9_.-]+\.md$/.test(p) ||
      /^dev\/reviews\/[A-Za-z0-9_.-]+\.md$/.test(p) ||
      /^dev\/state\/handoffs\/[A-Za-z0-9_.-]+\.md$/.test(p)));
}
