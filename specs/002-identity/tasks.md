---

description: "Task list for Identity (anonymous token) implementation"

---

# Tasks: Identity (Anonymous Token)

**Feature**: Identity (anonymous token)
**Branch**: `phase/1-identity`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Created**: 2026-12-31

**Tests**: Included — the spec explicitly mandates E2E-001..005 validation ("carry into tasks.md").

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this task belongs to (US1, US2, US3)

## Dependency Graph

```
T001 (test deps + config)
   ├─ T002 [P] (constants.ts additions)
   │     └─ T004 (storage.ts — needs TOKEN_STORAGE_KEY)
   ├─ T003 [P] (crypto.ts)
   └─ T005 [US1] (tests FIRST — E2E-001, E2E-003, FR-007 assertions)
         └─ T006 (hook implementation — needs T002, T003, T004)
               └─ T007 (App.tsx wiring)
                     ├─ T008 [US2] (tests — E2E-002)
                     │     └─ T009 [US3] (tests — E2E-004)
                     │           └─ T010 (in-memory fallback)
                     │                 └─ T011 (tests — E2E-005)
                     │                       └─ T012 (full automated validation)
```

**Note**: T005/T008/T009/T011 all touch `src/hooks/useAnonymousToken.test.ts` — they are
sequential by file-conflict rule even though the stories are otherwise independent.

## Phase 1: Setup

- [X] T001 Install exact-pinned dev dependencies (`vitest`, `jsdom`,
  `@testing-library/react`) — install latest stable, then strip all `^`/`~` prefixes from
  `package.json` (same pattern as foundation T003); add `"test": "vitest run"` script to
  `package.json`; add a Vitest `test` section (jsdom environment) to `vite.config.ts`.
  Verify: the test script is wired — `npm run test` reports "No test files found"
  (expected until T005 creates the first test file) and
  `grep -cE '[\^~]' package.json` returns 0.

## Phase 2: Foundational

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 [P] Add two constants to `src/constitution/constants.ts` with JSDoc:
  `TOKEN_STORAGE_KEY = 'theratrac_token'` and `UUID_V4_PATTERN` — the strict canonical
  lowercase regex `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/`
  (FR-008; clarification Q2). Group under a new "Identity" heading.
- [X] T003 [P] Create `src/utils/crypto.ts` exporting `generateAnonymousToken(): string` —
  use `crypto.randomUUID()` when available; otherwise construct a canonical lowercase
  RFC-4122 v4 UUID from `crypto.getRandomValues()` (research decision 1). No device,
  browser, or patient data involved (FR-005). No network imports (FR-006).
- [X] T004 Create `src/utils/storage.ts` exporting `safeGet(key: string): string | null`
  and `safeSet(key: string, value: string): boolean` — every `localStorage` access wrapped
  in try-catch; on any throw return `null`/`false` (FR-004; research decision 3). Import
  `TOKEN_STORAGE_KEY` as the default key.

**Checkpoint**: Foundation ready — user story implementation can begin

## Phase 3: User Story 1 — Get a token without doing anything (Priority: P1) 🎯 MVP

**Goal**: First load with empty storage silently creates and saves a valid canonical UUID v4.

**Independent Test**: Clear storage, load the app, confirm `theratrac_token` holds a valid
UUID v4 (E2E-001, SC-001).

### Tests for User Story 1 (write FIRST, ensure they FAIL)

- [X] T005 [US1] Create `src/hooks/useAnonymousToken.test.ts` with failing tests:
  E2E-001 (first load with empty storage creates a valid canonical UUID v4 and saves it),
  E2E-003 (corrupt, empty, uppercase, and non-v4 values are each replaced with a new
  valid token), and FR-007 assertions (the token value never appears in the rendered DOM
  and no console output captured during load contains it). Use Vitest + jsdom +
  @testing-library/react; mock `localStorage`.

### Implementation for User Story 1

- [X] T006 [US1] Implement `src/hooks/useAnonymousToken.ts` — the token lifecycle: read
  `TOKEN_STORAGE_KEY` via `safeGet` → validate against `UUID_V4_PATTERN` → if missing or
  invalid, `generateAnonymousToken()` + `safeSet` → re-read after write and adopt the
  stored value if it differs and is valid (FR-001, FR-002, FR-003, FR-009). Depends on
  T002, T003, T004, T005.
- [X] T007 [US1] Wire the hook into `src/App.tsx` — call `useAnonymousToken()` on mount;
  the token is never rendered, never logged, never passed to any network call (FR-007).
  The wordmark page must look identical. Depends on T006.

**Checkpoint**: User Story 1 fully functional — MVP

## Phase 4: User Story 2 — Keep the same token on return (Priority: P1)

**Goal**: Reload and browser reopen return the identical token; a valid token is never replaced.

**Independent Test**: Reload 20× — the token never changes (E2E-002, SC-002).

### Tests for User Story 2

- [X] T008 [US2] Add tests to `src/hooks/useAnonymousToken.test.ts`: E2E-002 — the token
  is identical across 20 consecutive mounts (SC-002); assert the valid-token reuse path
  (FR-003) never regenerates. The reuse behavior is already implemented by T006; these
  tests must pass without new implementation unless a failure reveals a gap.

**Checkpoint**: User Stories 1 AND 2 both work independently

## Phase 5: User Story 3 — Never be blocked by storage problems (Priority: P2)

**Goal**: When storage reads/writes throw, the page still renders with no error shown.

**Independent Test**: Make storage accessors throw — wordmark renders, zero console errors
(E2E-004, SC-004).

### Tests for User Story 3

- [X] T009 [US3] Add tests to `src/hooks/useAnonymousToken.test.ts`: E2E-004 — with
  `localStorage` getters/setters throwing, the app renders the wordmark with zero visible
  errors and an in-memory token is used for the page session (SC-004).

### Implementation for User Story 3

- [X] T010 [US3] Implement the in-memory fallback semantics in
  `src/hooks/useAnonymousToken.ts`: when `safeGet`/`safeSet` report failure, hold one
  generated token in memory for the page session, show no user-facing error, and attempt
  silent re-persistence on the next load (FR-004). Depends on T009.

**Checkpoint**: All user stories independently functional

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T011 Add tests to `src/hooks/useAnonymousToken.test.ts`: E2E-005 — spy on
  `fetch`, `XMLHttpRequest`, `WebSocket`, and `navigator.sendBeacon`; assert zero
  app-originated calls during load and zero calls carrying the token (SC-003, FR-006).
- [X] T012 Run full automated validation: `npm run test` (all E2E pass) and
  `npm run build` (zero TS errors); fix any failures. The `quickstart.md` manual browser
  steps (including visual confirmation that the wordmark page is unchanged) are
  owner-verified and not automated.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup; T002/T003 parallel, T004 after T002;
  BLOCKS all user stories
- **User Stories (Phases 3–5)**: Sequential by file-conflict rule (all stories share
  `src/hooks/useAnonymousToken.test.ts`); story order US1 → US2 → US3
- **Polish (Phase 6)**: Depends on all stories complete

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD)
- Hook implementation before App.tsx wiring
- Story complete before moving to next priority

### Parallel Opportunities

- T002 ∥ T003 (different files: `constants.ts` vs `crypto.ts`)
- No other parallelism: every remaining task touches a file an earlier task owns

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002–T004) — CRITICAL, blocks all stories
3. Complete Phase 3: User Story 1 (T005–T007)
4. **STOP and VALIDATE**: E2E-001 + E2E-003 pass; wordmark unchanged
5. Commit

### Incremental Delivery

1. Setup + Foundational → foundation ready
2. + US1 → token created and persisted (MVP)
3. + US2 → token proven stable across reloads
4. + US3 → storage failures never block the patient
5. + Polish → zero-network guarantee proven; full suite green

---

## Task Summary

| Phase | Tasks | Count |
|---|---|---|
| 1: Setup | T001 | 1 |
| 2: Foundational | T002–T004 | 3 |
| 3: US1 (MVP) | T005–T007 | 3 |
| 4: US2 | T008 | 1 |
| 5: US3 | T009–T010 | 2 |
| 6: Polish | T011–T012 | 2 |
| **Total** | | **12** |

## Notes

- E2E coverage: E2E-001→T005, E2E-002→T008, E2E-003→T005, E2E-004→T009, E2E-005→T011
- FR coverage: FR-001/002/003/009→T006, FR-004→T004+T010, FR-005→T003, FR-006→T011,
  FR-007→T005+T007, FR-008→T002
- All new dependencies exact-pinned (constitution prohibition)
- Tests co-located in `src/hooks/` — the constitution's permanent structure declares no
  `tests/` root (see plan.md Structure Decision)
- Commit after each task or logical group; never push directly to main