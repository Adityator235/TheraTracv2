# Implementation Plan: Identity (Anonymous Token)

**Branch**: `phase/1-identity` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-identity/spec.md`

## Summary

Silently provision a persistent anonymous UUID v4 token in `localStorage` on first load,
reuse it thereafter, never replace a valid token, degrade gracefully to an in-memory token
when storage fails, make zero network calls, and never display or log the token. Implemented
as the constitution-reserved `useAnonymousToken` hook plus `crypto`/`storage` utilities and
two new constants; validated by Vitest + jsdom tests covering E2E-001..005.

## Technical Context

**Language/Version**: TypeScript 5.8.3, strict mode (existing scaffold; no `any`)

**Primary Dependencies**: React 18.3.1, Vite 6.3.5 (existing). New dev-only: `vitest`,
`jsdom`, `@testing-library/react` — all exact-pinned per constitution (installation
confirmed with owner at implement stage).

**Storage**: `localStorage` key `theratrac_token`; in-memory fallback for the page session
when storage reads/writes throw (FR-004).

**Testing**: Vitest + jsdom + @testing-library/react; tests co-located in `src/` (the
constitution's permanent structure declares no `tests/` root). E2E-001..005 map 1:1 to
test cases; SC-003 verified by spying on `fetch`/`XMLHttpRequest`/`WebSocket`/`sendBeacon`
and asserting zero app-originated calls.

**Target Platform**: Modern browsers (Chrome 120+, Firefox 125+, Safari 17+)

**Project Type**: Single-page web application (wordmark page unchanged; no routing)

**Performance Goals**: Token resolution on load < 50ms (one storage read; generation is
negligible). No perceptible UI impact — the page renders the wordmark regardless.

**Constraints**: Zero network calls in this phase (FR-006); token never displayed or
logged (FR-007); token never derived from device/browser/patient data (FR-005); storage
key + validation pattern centralized in `src/constitution/constants.ts` (FR-008); all
package versions exact-pinned.

**Scale/Scope**: One token per browser; 3 new source files, 3 modified files
(`App.tsx`, `constants.ts`, `package.json`), 1 test file, 1 config touch
(`vite.config.ts` test section).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Article | Requirement | Compliance |
|---|---|---|
| Art. I — Privacy & Local-First Absolute | Token never leaves the device; no network calls; never displayed/logged; no accounts/identity | PASS — FR-006/FR-007 mandate zero network calls and no display/logging; token is a random UUID with no identity semantics |
| Art. I (Amendment 001) — Health settings | Out of scope this phase | PASS — spec excludes them; Phase 1.5 owns them |
| Art. II — Patient-First Accessibility | No new interactive elements; existing page unchanged | PASS — wordmark page untouched; no UI added |
| Art. III — Clinical Correctness Priority | No clinical logic | PASS — N/A this phase |
| Art. IV — Animation Governance | No animation | PASS — N/A this phase |
| Art. V — Backend Graceful Degradation | Silent fallback, zero user-facing errors | PASS — FR-004 in-memory token on storage failure mirrors the graceful-degradation philosophy |
| Prohibition — `any` types | Strict TypeScript | PASS — no `any` in new code |
| Prohibition — magic numbers | Constants centralized | PASS — FR-008: key + pattern in `constants.ts` |
| Prohibition — version pinning | Exact versions | PASS — new dev dependencies exact-pinned |
| Art. 3 — Folder architecture | Files in declared directories | PASS — `src/hooks/useAnonymousToken.ts`, `src/utils/crypto.ts`, `src/utils/storage.ts` (all reserved); tests co-located in declared dirs |
| App name | "TheraTrac" | PASS — no user-facing text added |

**GATE RESULT**: All gates pass. No violations. Complexity Tracking left empty.

**Post-Phase-1 re-check**: Design added no new network surface, no UI, no animation, no
clinical logic, and no files outside declared directories (tests co-located in
`src/hooks/`). All gates still pass.

## Project Structure

### Documentation (this feature)

```text
specs/002-identity/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

No `contracts/` directory: this phase exposes no external interface (no API, no UI
contract beyond the unchanged wordmark). The localStorage key registry in the
constitution is the only contract surface, and it is unchanged.

### Source Code (repository root)

```text
src/
├── App.tsx                              # MODIFIED: call useAnonymousToken() on mount
├── constitution/
│   └── constants.ts                     # MODIFIED: + TOKEN_STORAGE_KEY, + UUID_V4_PATTERN
├── hooks/
│   ├── useAnonymousToken.ts             # NEW: token lifecycle (read → validate → create → save → re-read)
│   └── useAnonymousToken.test.ts        # NEW: E2E-001..005
└── utils/
    ├── crypto.ts                        # NEW: generateAnonymousToken (randomUUID + getRandomValues fallback)
    └── storage.ts                       # NEW: safeGet/safeSet localStorage wrappers (try-catch)
```

`vite.config.ts` gains a `test` section (Vitest + jsdom) — declared file, no new root.

**Structure Decision**: Single-project SPA layout per constitution Article 3. Test files
are co-located inside declared directories because the permanent structure declares no
`tests/` root; adding one would require a constitution amendment.

## Complexity Tracking

> No Constitution Check violations — table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | — | — |