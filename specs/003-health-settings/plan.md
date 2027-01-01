# Implementation Plan: Health Settings (Phase 1.5)

**Branch**: `phase/1.5-health-settings` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-health-settings/spec.md`

## Summary

An optional, on-device six-question screening screen that stores answers under
`theratrac_health` through the safe storage wrappers and exposes them through one typed
hook (`useHealthSettings`) for later phases to adapt exercises and show warnings. No
exercise behavior is built here. Plain accessible Tailwind choice buttons (no free text,
birthdate, or slider); temporary navigation from the wordmark page via local state (no
router); per-field validation ignores invalid stored values; storage failure degrades to
in-memory answers with a plain-language notice; "delete all" uses in-page confirmation.

## Technical Context

**Language/Version**: TypeScript 5.8.3, strict mode (existing scaffold; no `any`)

**Primary Dependencies**: React 18.3.1, Vite 6.3.5, Tailwind 3.4.17 (all existing).
**No new runtime dependencies** — plain accessible controls per clarification Q4; the
constitution allows custom Tailwind components for gap-filling. Test stack: Vitest 3.2.7 +
jsdom 31.3.0 + @testing-library/react 16.3.3 (existing).

**Storage**: localStorage key `theratrac_health` (`HEALTH_STORAGE_KEY` in constants.ts),
via existing `safeGet`/`safeSet` wrappers plus a new `safeRemove`; answers held in memory
when storage fails (FR-006).

**Testing**: Vitest + jsdom + RTL; tests co-located in `src/hooks/` (the constitution
declares no `tests/` root). E2E-001..007 map 1:1 to test cases.

**Target Platform**: Modern browsers (Chrome 120+, Firefox 125+, Safari 17+)

**Project Type**: Single-page web application (wordmark + settings screen, local-state
view switch, no router)

**Performance Goals**: Instant screen render; synchronous localStorage writes; no
perceptible UI impact.

**Constraints**: Zero network calls carrying health data (FR-008); AAA contrast (7.0:1 /
4.5:1) for all text on this screen; 48px minimum touch targets; 18px minimum body font;
full keyboard operation; ARIA live announcements for save, delete, and warning changes
(FR-013); no free text, birthdate, or slider (FR-003); answers never diagnosed or
treatment-recommended (Amendment 001 rule 5).

**Scale/Scope**: One screen, six questions, one hook, one page component. Modified:
`App.tsx`, `constants.ts`, `types/index.ts`, `storage.ts`. New: `Settings.tsx`,
`useHealthSettings.ts` + test file.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Article | Requirement | Compliance |
|---|---|---|
| Art. I — Privacy & Local-First Absolute | Answers never leave the device; no network calls | PASS — FR-008 forbids network, log, and export; storage is localStorage-only via safe wrappers |
| Art. I (Amendment 001) — Health Settings | Optional, skippable; on-device; 48px targets; keyboard; no free text/birthdate/slider; viewable/editable/deletable; warnings-only | PASS — FR-002/003/007/012/013; US3 covers view/change/delete; behavior table stays a handoff |
| Art. II — Patient-First Accessibility | AAA contrast, 48px targets, 18px font, keyboard nav, ARIA live regions, prefers-reduced-motion | PASS — FR-012/FR-013; no animation this phase; high-contrast toggle deferred by Amendment 003 with its interim safeguard (AAA contrast remains mandatory) honored |
| Art. III — Clinical Correctness Priority | No clinical logic | PASS — this phase stores answers only; adaptation behaviors are handed to later phases |
| Art. IV — Animation Governance | Framer Motion only | PASS — no animation in this phase |
| Art. V — Backend Graceful Degradation | Silent fallback, never degrade patient experience | PASS — FR-006 keeps answers in memory with a plain-language notice (stricter than silent: the patient is told) |
| Prohibition — `any` types | Strict TypeScript | PASS — typed hook contract in contracts/ |
| Prohibition — magic numbers | Constants centralized | PASS — `HEALTH_STORAGE_KEY` in constants.ts (FR-004) |
| Prohibition — design tokens | Tokens only | PASS — Tailwind tokens; no raw color/spacing values |
| Prohibition — version pinning | Exact versions | PASS — no new dependencies |
| Art. 3 — Folder architecture | Files in declared directories | PASS — `pages/Settings.tsx` (reserved), `hooks/`, `types/`, `utils/`, `constitution/` |
| Phase Governance (v2.2.0) | Phase 1.5 is the current phase | PASS — Amendment 002 inserted this slot |
| App name | "TheraTrac" | PASS |

**GATE RESULT**: All gates pass. No violations. Complexity Tracking left empty.

**Post-Phase-1 re-check**: Design added no network surface, no animation, no new
dependencies, and no files outside declared directories (tests co-located in
`src/hooks/`). The typed hook contract matches the ratified `TheraTracHealthSettings`
shape exactly (extend-only: a new interface, no field or `exerciseType` value changed).
All gates still pass.

## Project Structure

### Documentation (this feature)

```text
specs/003-health-settings/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── useHealthSettings.md
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── App.tsx                              # MODIFIED: temporary Settings button + local-state view switch (FR-014)
├── constitution/
│   └── constants.ts                     # MODIFIED: + HEALTH_STORAGE_KEY (FR-004)
├── hooks/
│   ├── useHealthSettings.ts             # NEW: typed hook — load → validate → answer → save → delete
│   └── useHealthSettings.test.ts        # NEW: E2E-001..007
├── pages/
│   └── Settings.tsx                     # NEW: six-question screen (reserved page in constitution)
├── types/
│   └── index.ts                         # MODIFIED: + AgeBand type, + TheraTracHealthSettings (Amendment 001)
└── utils/
    └── storage.ts                       # MODIFIED: + safeRemove wrapper
```

**Structure Decision**: Single-project SPA layout per constitution Article 3.
`Settings.tsx` is a reserved page. Tests co-locate in `src/hooks/` because the permanent
structure declares no `tests/` root.

## Complexity Tracking

> No Constitution Check violations — table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | — | — |