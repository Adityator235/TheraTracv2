# Tasks: Health Settings (Phase 1.5)

**Feature**: Health Settings (Phase 1.5)
**Branch**: `phase/1.5-health-settings`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Created**: 2026-12-31

**Tests**: Included — the spec explicitly mandates E2E-001..007 validation ("carry into tasks.md").

**Setup phase**: Not needed — no new dependencies this phase (plain Tailwind controls per
clarification Q4); the Vitest + jsdom + RTL stack was verified in the identity phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this task belongs to (US1, US2, US3)

## Dependency Graph

```
T001 [P] (constants.ts) ─┐
T002 [P] (types/index.ts) ─┼─ T004 [US1] (tests FIRST) ─ T005 (hook) ─ T006 (Settings.tsx + App wiring)
T003 [P] (storage.ts) ────┘                                              ─ T007 [US2] (tests) ─ T008 (warnings)
                                                                            ─ T009 [US3] (tests) ─ T010 (clear + delete)
                                                                              ─ T011 (E2E-005 tests) ─ T012 (E2E-007 tests) ─ T013 (full validation)
```

**Note**: T004/T007/T009/T011/T012 all touch `src/hooks/useHealthSettings.test.ts`, and
T006/T008/T010 all touch `src/pages/Settings.tsx` — those sequences are forced by the
file-conflict rule even though the stories are otherwise independent.

## Phase 1: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T001 [P] Add `HEALTH_STORAGE_KEY = 'theratrac_health'` with JSDoc to
  `src/constitution/constants.ts` under a new "Health Settings" heading (FR-004; the key
  is already in the constitution's registry — Amendment 001).
- [X] T002 [P] Add to `src/types/index.ts` the ratified `AgeBand` type and
  `TheraTracHealthSettings` interface exactly as documented in Amendment 001 / the
  constitution (six optional fields; `affectedSide` absent means unsure). Extend-only —
  no existing field or `exerciseType` value changes.
- [X] T003 [P] Add `safeRemove(key: string): boolean` to `src/utils/storage.ts` —
  `localStorage.removeItem` wrapped in try-catch, returning false on any throw
  (FR-007; mirrors the existing `safeGet`/`safeSet` pattern).

**Checkpoint**: Foundation ready — user story implementation can begin

## Phase 2: User Story 1 — Answer or skip (Priority: P1) 🎯 MVP

**Goal**: A patient answers any number of the six questions, or none; answers persist and
skipping stores nothing.

**Independent Test**: Save one answer, reload, and confirm only that answer is stored
(E2E-001, SC-001). Skipping stores nothing and blocks nothing (E2E-002, SC-004).

### Tests for User Story 1 (write FIRST, ensure they FAIL)

- [X] T004 [US1] Create `src/hooks/useHealthSettings.test.ts` with failing tests:
  E2E-001 (partial answers persist across reload; only answered fields stored), E2E-002
  (skipping stores nothing), E2E-006 (blocked or corrupt storage does not crash — answers
  fall back to memory with a plain-language notice). Vitest + jsdom + RTL; mock
  `localStorage`.

### Implementation for User Story 1

- [X] T005 [US1] Implement `src/hooks/useHealthSettings.ts` per
  `contracts/useHealthSettings.md`: load → per-field allowlist validation keeping valid
  fields and dropping invalid ones (FR-005) → `setAnswer`/`clearAnswer` persisting the
  whole sanitized object via `safeSet` (FR-002, FR-004) → `storageFailed` flag with
  in-memory answers when storage fails (FR-006). Depends on T001–T004.
- [X] T006 [US1] Implement `src/pages/Settings.tsx` — the six-question screen: labeled
  choice buttons per question (FR-001, FR-003: no free text, birthdate, or slider), age
  band offering only `18_44`/`45_64`/`65_74`/`75_plus` (`under_18` hidden per
  clarification Q1), 48px targets + 18px body text + AAA contrast (FR-012), a
  storage-failure notice from FR-006 when `storageFailed`, save changes announced in
  an ARIA live region (FR-013), and a way back to the wordmark. Wire a temporary
  Settings button on the wordmark page in `src/App.tsx` using local state — no router
  (FR-014).
  Depends on T005.

**Checkpoint**: User Story 1 fully functional — MVP

## Phase 3: User Story 2 — See safety information (Priority: P1)

**Goal**: The emergency message is visible before the first question, with or without
saved answers; "Yes" answers surface their warnings.

**Independent Test**: The emergency message is visible before the first question, with or
without saved answers (E2E-004).

### Tests for User Story 2

- [X] T007 [US2] Add failing tests to `src/hooks/useHealthSettings.test.ts`: E2E-004 —
  the emergency text ("New face drooping, arm weakness or trouble speaking is an
  emergency. Call emergency services now.") is always visible before the first question;
  "Yes" to stiffness/pain shows the do-not-force-movement warning; "Yes" to recent
  surgery shows the clinician-clearance prompt; warning changes are announced in ARIA
  live regions.

### Implementation for User Story 2

- [X] T008 [US2] Add to `src/pages/Settings.tsx`: always-visible emergency message
  (FR-009), stiffness/pain warning (FR-010), surgery clearance prompt (FR-011), and ARIA
  live-region announcements for warning changes (FR-013). Depends on T006, T007.

**Checkpoint**: User Stories 1 AND 2 both work independently

## Phase 4: User Story 3 — View, change and delete (Priority: P1)

**Goal**: A patient changes an answer, clears one, then deletes all; storage matches
after each step.

**Independent Test**: Change an answer, clear one, then delete all; storage matches after
each step (E2E-003).

### Tests for User Story 3

- [X] T009 [US3] Add failing tests to `src/hooks/useHealthSettings.test.ts`: E2E-003 —
  changing an existing answer overwrites it; clearing one answer removes only that field;
  "Delete all" requires in-page confirmation and then removes the `theratrac_health` key;
  storage matches after each step.

### Implementation for User Story 3

- [X] T010 [US3] Add to `src/pages/Settings.tsx`: per-question clear controls (FR-002)
  and a "Delete all" flow with in-page two-step confirmation invoking `safeRemove`
  (FR-007), with ARIA live-region announcements for clear and delete (FR-013). Depends
  on T008, T009.

**Checkpoint**: All user stories independently functional

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T011 Add tests to `src/hooks/useHealthSettings.test.ts`: E2E-005 — spy on
  `fetch`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon`, and console methods
  while exercising the screen; assert zero calls carrying health data (FR-008, SC-002).
- [X] T012 Add tests to `src/hooks/useHealthSettings.test.ts`: E2E-007 — every task
  (answer, clear, delete all, navigation) is completable with the keyboard alone; save,
  delete, and warning changes are announced in ARIA live regions (SC-003, FR-013).
- [X] T013 Run full automated validation: `npm run test` (all E2E-001..007 pass) and
  `npm run build` (zero TS errors); fix any failures. The `quickstart.md` manual browser
  steps are owner-verified and not automated.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: T001/T002/T003 parallel (different files); BLOCKS all stories
- **User Stories (Phases 2–4)**: Sequential by file-conflict rule (all stories share the
  test file and `Settings.tsx`); story order US1 → US2 → US3
- **Polish (Phase 5)**: Depends on all stories complete

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD)
- Hook before screen; screen before warnings/clear/delete
- Story complete before moving to next priority

### Parallel Opportunities

- T001 ∥ T002 ∥ T003 (constants.ts vs types/index.ts vs storage.ts)
- No other parallelism: every remaining task touches a file an earlier task owns

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational (T001–T003) — CRITICAL, blocks all stories
2. Complete Phase 2: User Story 1 (T004–T006)
3. **STOP and VALIDATE**: E2E-001 + E2E-002 + E2E-006 pass; wordmark + settings screen work
4. Commit

### Incremental Delivery

1. Foundational → storage/type/constant layer ready
2. + US1 → answers persist, skipping safe (MVP)
3. + US2 → safety information visible
4. + US3 → full view/change/delete
5. + Polish → privacy and keyboard guarantees proven; full suite green

---

## Task Summary

| Phase | Tasks | Count |
|---|---|---|
| 1: Foundational | T001–T003 | 3 |
| 2: US1 (MVP) | T004–T006 | 3 |
| 3: US2 | T007–T008 | 2 |
| 4: US3 | T009–T010 | 2 |
| 5: Polish | T011–T013 | 3 |
| **Total** | | **13** |

## Notes

- E2E coverage: E2E-001→T004, E2E-002→T004, E2E-003→T009, E2E-004→T007, E2E-005→T011,
  E2E-006→T004, E2E-007→T012
- FR coverage: FR-001→T006, FR-002→T005+T006+T010, FR-003→T006, FR-004→T001+T005,
  FR-005→T005, FR-006→T005+T006, FR-007→T003+T010, FR-008→T011, FR-009→T008,
  FR-010→T008, FR-011→T008, FR-012→T006, FR-013→T006+T008+T010+T012, FR-014→T006
- SC coverage: SC-001→T004, SC-002→T011, SC-003→T012, SC-004→T004
- `under_18` stays in the ratified `AgeBand` type; the UI hides it (clarification Q1)
- High-contrast toggle is NOT in this phase (Amendment 003 deferral); AAA contrast still
  mandatory for everything shipped
- No new dependencies — nothing to pin this phase
- Commit after each task or logical group; never push directly to main