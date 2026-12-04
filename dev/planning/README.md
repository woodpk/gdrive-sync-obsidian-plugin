# Planning

> [!IMPORTANT]
> **PROJECT-WIDE OWNER HOLD — TEMPORARILY SUSPENDED AS OF 2026-12-04.**
> The entire BRAIN project is paused while the Owner explores a potentially higher-quality method of solving the underlying problem. **No development, build, tests/PHX-CI, independent review, sync/device operation, integration, installation, or release is authorized.**
> **R3 is NOT qualified and MUST NOT be executed without a fresh Owner directive.** Prior "active", "authorized", and "next step" statements below are retained as historical context and **do not authorize continuing work**. No automatic resume date.
> See [authoritative project-wide suspension and frozen checkpoint](PROJECT-TEMPORARY-SUSPENSION-2026-12-04.md) and [project status in current-state.yaml](../state/current-state.yaml).

**DEC-362 (2026-11-18):** [Stable Drive-ID content-update correction](02-workstreams/WS-05-integrated-sync-product/tasks/stable-drive-id-content-update-correction-2026-11-18.md) is the required corrective prerequisite before DEC-339 planner cutover/activation. Ordinary existing-file update and clean-merge propagation must preserve the established Google Drive ID; implementation has not started.

**DEC-339 (2026-11-17):** [Minimal production inventory integration](02-workstreams/WS-05-integrated-sync-product/tasks/dec339-inventory-production-integration-2026-11-17.md) remains the current inventory integration plan, now explicitly gated behind DEC-362. Dormant software exists; live database migration, activation and release remain unauthorized.

Purpose: current target-system definition, workstream decomposition, requirement coverage, and verification planning derived from project authority.

Allowed artifact classes: target-system specifications and traceability, canonical workstreams and their build decompositions, requirement-to-workstream coverage, and Stage-1/whole-project verification planning.

Prohibited artifact classes: historical PHX-CI execution output, completed review reports, ad hoc task hierarchies outside owning workstreams, or material decisions that belong in the decision register.

Authority status: planning is subordinate to accepted authority and may not silently contradict current decisions.

Naming: use the exact canonical `01-target-system/`, `02-workstreams/`, and `03-verification/` structure. Workstream directories use `WS-##-<kebab-case-name>`.


## Current authorized new build unit

`WS-07/BVP_WINDOWS_CONTROLLER_OAUTH` (Owner DEC-357, 2026-10-28): [standalone task contract and requirements](02-workstreams/WS-07-brain-verification-platform/tasks/bvp-windows-controller-oauth-2026-10-28.md). Indexed under WS-07, with BVP target specification, traceability, architecture, full build decomposition and verification coverage. This is **draft implementation, first PHX-CI BLOCKED (run `422cc526-615e-4848-8566-9f4152b5126e`), NOT QUALIFIED**, and is not a production WS-03 OAuth feature. The current-state file records the exact Builder ownership and next qualification gates.

