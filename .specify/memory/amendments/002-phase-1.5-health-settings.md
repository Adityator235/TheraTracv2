# TheraTrac Constitution: Proposed Amendment 002 — Phase 1.5 Health Settings (Roadmap Slot)

**Status:** PROPOSED — owner approval via this PR ratifies it
**Version:** 2.0.0 → 2.1.0 (minor — adds a roadmap phase; no principle redefined or removed)
**Drafted:** 2026-12-31
**Applies to:** `.specify/memory/constitution.md` (Phase Governance) and `README.md` (Development Phases)

## Why

The 002-identity spec flagged that Health Settings — ratified by Amendment 001 — have no
phase in the roadmap. The owner delegated the placement decision (2026-12-31): Health
Settings gets a dedicated slot, "Phase 1.5: Health Settings", immediately after Identity
and before any tracking work, because screening warnings and adaptation logic are
functional safety that the Camera/Hand/Face/Calibration phases depend on. The
interpolated numbering avoids renumbering the existing phases.

## Changes

1. `README.md` — Development Phases: insert "Phase 1.5 Health Settings" between
   "Phase 1 Identity" and "Phase 2 UI".
2. `.specify/memory/constitution.md` — Phase Governance: "eleven phases" → "twelve
   phases"; version footer → 2.1.0.

## Carried-forward open items

Amendment 001's open items remain open: the under-18 scope decision and the therapist
review of the screening table and TBD constant values.

## On ratification

When the owner merges this PR, the constitution becomes v2.1.0 and the next feature spec
(003-health-settings) is written against the Phase 1.5 slot.