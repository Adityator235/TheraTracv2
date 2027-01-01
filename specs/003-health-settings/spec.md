# Feature Specification: Health Settings

**Path:** `specs/003-health-settings/spec.md`
**Phase:** 1.5
**Status:** Draft
**Date:** 2026-12-31
**Constitution:** v2.1.0

## Summary
An optional, on-device screen with six questions that later phases use to adapt exercises and show warnings. It does not diagnose or recommend treatment.

## User stories

### US1 (P1): Answer or skip
A patient answers any number of the six questions, or none.
**Independent test:** save one answer, reload, and confirm only that answer is stored. Skipping stores nothing and blocks nothing.

### US2 (P1): See safety information
**Independent test:** the emergency message is visible before the first question, with or without saved answers.

### US3 (P1): View, change and delete
**Independent test:** change an answer, clear one, then delete all; storage matches after each step.

## Functional requirements

### Questions and storage
- **FR-001:** Settings MUST offer `ageBand`, `affectedSide`, `handStiffnessOrPain`, `recentHandOrFaceSurgery`, `seizuresOrLightSensitivity` and `tremor`. The `ageBand` UI MUST NOT offer the `under_18` choice until scope, supervision and consent are decided; the ratified enum value remains in the type.
- **FR-002:** Every question MUST be optional and clearable. Unanswered means the field is absent, not `false`.
- **FR-003:** Controls MUST be labeled choice buttons. No free text, birthdate or slider.
- **FR-004:** Answers MUST be stored under `theratrac_health` through the safe storage wrappers, with the key in `constants.ts`.
- **FR-005:** Invalid stored values MUST be ignored, keeping the valid ones.
- **FR-006:** If saving fails, the app MUST keep answers in memory and show the notice: "We can't save your answers right now — they will last only until you close this page."
- **FR-007:** "Delete all" MUST ask for in-page confirmation, then remove the key.
- **FR-008:** Answers MUST never appear in a network call, `SessionPayload`, log or export.

### Safety text
- **FR-009:** Always show: "New face drooping, arm weakness or trouble speaking is an emergency. Call emergency services now."
- **FR-010:** "Yes" to stiffness or pain MUST show a warning not to force movement.
- **FR-011:** "Yes" to recent surgery MUST prompt the patient to get clinician clearance first.

### Accessibility
- **FR-012:** Targets at least `MINIMUM_TOUCH_TARGET_PX`, body text at least 18px, AAA contrast.
- **FR-013:** All actions MUST work by keyboard. Save, delete and warning changes MUST be announced in ARIA live regions.
- **FR-014:** Until Phase 2 navigation exists, Settings MUST be reachable from the wordmark page via a temporary button using local state — no router.

## Behaviors handed to later phases
This phase stores these answers and exposes them through one typed hook. It does not build the exercise behavior.

| Answer | Later behavior |
|---|---|
| Age band | Default rest prompts |
| Affected side | Affected or unaffected progress labels |
| Stiffness or pain, surgery | Repeat the warning before exercises |
| Seizures or light sensitivity | No celebrations or nonessential motion |
| Tremor | More smoothing and hold tolerance |

`REST_PROMPT_INTERVAL_MS`, `TREMOR_SMOOTHING_FACTOR` and `TREMOR_HOLD_TOLERANCE_MS` stay TBD until a therapist sets them. This phase needs none of their values.

## Success criteria
- **SC-001:** All answers survive a reload when storage works.
- **SC-002:** Zero network requests carry health data.
- **SC-003:** Every task can be completed with a keyboard alone.
- **SC-004:** Skipping takes no more than one action. "Skip" means simply not answering — no explicit skip control exists.

## E2E validation (carry into tasks.md)
- **E2E-001:** partial answers persist
- **E2E-002:** skip stores nothing
- **E2E-003:** clear one and delete all work
- **E2E-004:** warnings and emergency text appear correctly
- **E2E-005:** no request or log contains health data
- **E2E-006:** blocked or corrupt storage does not crash the page
- **E2E-007:** keyboard-only completion

## Out of scope
Camera, tracking, sessions, backend, dashboard and export.

## Clarifications

### Session 2026-12-31

- Q: Under-18 scope — keep `under_18` visible, hide it, or remove it? → A: Keep the ratified enum value; the UI hides the choice until scope, supervision and consent are decided. No amendment. (FR-001)
- Q: How do patients reach Settings with no navigation yet? → A: Temporary button on the wordmark page using local state; no router. (FR-014)
- Q: High-contrast toggle — build minimal now or defer? → A: Defer to Phase 2 via Amendment 003 (separate governance PR); AAA contrast requirements remain unchanged for everything shipped meanwhile.
- Q: Plain accessible controls now, or settle the 21st.dev/shadcn question (R10) first? → A: Plain Tailwind controls now — the constitution allows custom components for gap-filling; R10 remains a Phase 2 design decision.