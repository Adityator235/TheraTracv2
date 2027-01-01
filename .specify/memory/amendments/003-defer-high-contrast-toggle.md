# TheraTrac Constitution: Proposed Amendment 003 — High-Contrast Toggle Deferred to Phase 2 UI

**Status:** PROPOSED — owner approval via this PR ratifies it
**Version:** 2.1.0 → 2.2.0 (minor — reschedules one requirement; the principle itself is kept, not removed or redefined)
**Drafted:** 2026-12-31
**Applies to:** `.specify/memory/constitution.md` (Principle II)

## Why

Principle II requires the high-contrast mode toggle to be accessible from every page
without navigation. Phase 1.5 (Health Settings) ships pages before the Phase 2 UI
exists, and there is no high-contrast token palette to toggle yet. The owner decided
(2026-12-31, during 003-health-settings clarification): defer the toggle to Phase 2
rather than build a speculative minimal toggle now — consistent with the owner's
standing direction that UI comes last and functionality matters more.

## Changes

1. Principle II — the toggle sentence gains a deferral clause: the toggle is implemented
   in Phase 2 UI; until it ships, every shipped UI MUST continue to meet the AAA
   contrast ratios Principle II already states.
2. Version footer → 2.2.0.

## Binding interim safeguards

- All pages shipped before Phase 2 MUST continue to meet WCAG 2.1 AAA contrast
  (7.0:1 normal, 4.5:1 large) for all text.
- The `highContrastMode` field in `TheraTracPreferences` (ratified by Amendment 001)
  is unchanged; Phase 2 implements the toggle against that existing field.
- The deferral covers the toggle's schedule only; every other Principle II requirement
  is unchanged and fully binding now.

## Version rationale

MINOR (2.2.0): the Patient-First Accessibility principle is kept in full; the amendment
reschedules one of its requirements to a later phase with binding interim safeguards,
rather than removing or redefining the principle. The owner may escalate to MAJOR if
they consider deferring an accessibility requirement a redefinition.

## Carried-forward open items

Amendment 001's open items remain open: the under-18 supervision/consent scope decision
(the UI hides the `under_18` choice until decided — recorded in the 003-health-settings
spec) and the therapist review of the screening table and TBD constant values.

## On ratification

When the owner merges this PR, the constitution becomes v2.2.0 and Phase 1.5 proceeds
without the toggle (recorded in the 003-health-settings clarifications).