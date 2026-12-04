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

/** Historical .4 staged pair, measured by PHX-CI run
 * 058c81d4-b119-443d-bdbd-8d71f6aef044; retain immutable evidence.
 */
export const S09A_PRIOR_VALIDATION_ARTIFACTS = Object.freeze({
  sourceCommit: "1182bedd252342a25e04dd3a699c31fe49a982a1",
  artifactSha256: "d79f6e551bf046eee6a2a727107ed5de152a8c4984b4105e5adb2ef12e702bf9",
  windowsManifestSha256: "d4e1c6602550e5c6cbd5d233dcc993abca9955d03777a683ce4ab37b01747965",
  iosManifestSha256: "8ecbdff88f24c0f0ef45e1643060969440d61ba38d1b9a06d1fd1eddce02cef0",
  iosReleaseTag: "0.1.20-bvp.4",
  windowsIdentitySha256: "cf38990d1feeb3d0fc49bec87e07f0c5156f0ad007d905df5d8c08fc6852a91c",
  iosIdentitySha256: "42b5ec766d9251fdbea58764d13304942a7cafffff8053a3d890f18b1887af6c",
});

/** Exact .6 Windows+iOS staging measurements, original PHX-CI
 * ca4f1023-f1d7-4e97-9a27-0a7d5fff64ca. No installation/dispatch grant.
 */
export const S09A_CURRENT_VALIDATION_ARTIFACTS = Object.freeze({
  sourceCommit: "177b4ab42e3ed730efad902997456aa0aa62387c",
  artifactSha256: "dbe2468a204a587853eeee7fe6a967d822ed5997a18e925ef04054edab71ddfe",
  windowsManifestSha256: "f6c02466d55b47e2cfb55c5efc9fee5d4ca32d5626048f5e22dfe45fbb2b2fef",
  iosManifestSha256: "f6c02466d55b47e2cfb55c5efc9fee5d4ca32d5626048f5e22dfe45fbb2b2fef",
  iosReleaseTag: "0.1.20-bvp.6",
  windowsIdentitySha256: "c4a88d333c5b28ed168182c53cf1dbf521b7f6c9c8c1e415670826230408d48d",
  iosIdentitySha256: "c4a88d333c5b28ed168182c53cf1dbf521b7f6c9c8c1e415670826230408d48d",
});
export function resolveS09AValidationArtifacts(source: unknown, artifact: unknown, windowsManifest: unknown) {
  return [S09A_VALIDATION_ARTIFACTS, S09A_PRIOR_VALIDATION_ARTIFACTS, S09A_CURRENT_VALIDATION_ARTIFACTS].find(pair =>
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
