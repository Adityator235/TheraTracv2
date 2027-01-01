# TheraTrac Constitution: Proposed Amendment 004 — Roadmap Reorder: UI Last (Functionality First)

**Status:** PROPOSED — owner approval via this PR ratifies it
**Version:** 2.2.0 → 2.3.0 (minor — reorders the roadmap; no principle removed or redefined)
**Drafted:** 2027-01-01
**Applies to:** `README.md` (Development Phases) and `.specify/memory/constitution.md` (Phase Governance)

## Why

The owner directed functionality-first, UI-last: "UI last, functionality matters more,"
and "make sure the project is able to adapt and be compatible with UI changes at the
end." The roadmap had UI as Phase 2 (early), before the camera and tracking phases. This
reorders the roadmap so UI follows all functionality phases, letting clinical tracking
logic be built and verified before visual work. The design-token system and folder
structure already make late UI changes adaptable; this amendment sequences the work to
match that priority.

## Changes

1. `README.md` — Development Phases: move UI from Phase 2 to Phase 10 (after Backend,
   before Polish). The camera and tracking phases each shift up one number.
2. `.specify/memory/constitution.md` — Phase Governance: update the phase-order
   reference (UI is no longer Phase 2 after Health Settings); version footer → 2.3.0;
   header changelog corrected (Amendment 003 noted as owner-merged via PR #6).

## New roadmap

Foundation → Phase 1 Identity → Phase 1.5 Health Settings → Phase 2 Camera →
Phase 3 Hand Tracking → Phase 4 Face Symmetry → Phase 5 Calibration →
Phase 6 Session Intelligence → Phase 7 Bilateral → Phase 8 Dashboard →
Phase 9 Backend → Phase 10 UI → Phase 11 Polish

## What does NOT change

- The number of phases (twelve) and the Speckit cycle per phase.
- The phase-governance principle: sequential, no skipping without amendment.
- Completed phases: Foundation, Identity, Health Settings (all merged in main).
- The tech stack — owner: "for now lets stick to default."
- Amendment 001's open items (under-18 scope, therapist review) — carried forward.

## Version rationale

MINOR (2.3.0): reordering the roadmap materially changes guidance but removes and
redefines no principle; the privacy, accessibility, clinical-priority, animation, and
degradation principles are untouched. Completed phases are unaffected, so there is no
backward incompatibility. The owner may escalate to MAJOR if they consider reordering the
phase sequence a redefinition of governance.

## On ratification

When the owner merges this PR, the constitution becomes v2.3.0 and the next phase to spec
is Phase 2: Camera (functionality-first).