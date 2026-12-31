# Feature Specification: Identity (anonymous token)

**Path:** `specs/002-identity/spec.md`
**Phase:** 1, Identity
**Status:** Draft
**Date:** 2026-12-31
**Constitution:** v2.0.0

## Summary
The app silently gives each browser a random anonymous token and reuses it. There are no accounts, forms or screens.

## Clarifications

### Session 2026-12-31

- Q: Two tabs open on first visit both generate a token — what convergence does the spec promise? → A: Best-effort: after writing the generated token, re-read storage and adopt the stored value if it differs; the rare millisecond race window resolves on reload.
- Q: What exactly counts as a "valid UUID v4" in FR-002? → A: Strict canonical — lowercase RFC-4122 v4 only (exactly what `crypto.randomUUID()` produces); uppercase, other UUID versions, or any other value is invalid and replaced.
- Q: What does "requests" in SC-003 mean given Vite HMR makes dev-server requests? → A: App-originated requests only — Vite dev-server/HMR traffic is excluded; E2E-005 is verified in a production preview where HMR is absent.

## User stories

### US1 (P1): Get a token without doing anything
A patient opens TheraTrac for the first time and a token is created with no interaction.
**Independent test:** clear storage, load the app, and confirm `theratrac_token` holds a valid UUID v4.

### US2 (P1): Keep the same token on return
**Independent test:** reload and reopen the browser; the token is unchanged.

### US3 (P2): Never be blocked by storage problems
**Independent test:** make storage reads and writes throw; the page still renders with no error shown.

## Functional requirements
- **FR-001:** On load, the app MUST read `theratrac_token`.
- **FR-002:** If the value is missing or not a valid UUID v4, the app MUST create one with the Web Crypto API and save it. "Valid UUID v4" means the strict canonical lowercase RFC-4122 v4 format — exactly what `crypto.randomUUID()` produces; uppercase, other UUID versions, and any other value are invalid.
- **FR-003:** A valid token MUST NOT be replaced.
- **FR-004:** If storage fails, the app MUST use one in-memory token for that page session, with no user-facing error.
- **FR-005:** The token MUST NOT be derived from device, browser or patient data.
- **FR-006:** This phase MUST NOT make any network call.
- **FR-007:** The token MUST NOT be displayed or written to logs.
- **FR-008:** The storage key and validation pattern MUST live in `src/constitution/constants.ts`.
- **FR-009:** After saving a newly created token, the app MUST re-read `theratrac_token` and adopt the stored value if it differs (two-tab first-visit race).

## Edge cases
| Case | Expected behavior |
|---|---|
| Corrupt or empty value (including uppercase or non-v4 UUIDs) | Replace with a new token |
| Two tabs on first visit | Each tab re-reads storage after writing and adopts the stored token if it differs; the rare simultaneous-generation race resolves on reload |
| Patient clears browser data | New token; earlier backend records are not relinked |
| Insecure HTTP on a LAN device | `crypto.randomUUID()` is unavailable; the app must not crash. The plan decides on a `crypto.getRandomValues` fallback. |
| Shared device | Patients share one token. Accepted limit of having no accounts. |

## Success criteria
- **SC-001:** 100% of first loads with working storage save one valid token.
- **SC-002:** The token is identical across 20 consecutive reloads.
- **SC-003:** Zero app-originated requests carry the token or go to a backend (Vite dev-server/HMR traffic excluded; verified in a production preview).
- **SC-004:** Zero visible errors when storage is blocked.

## E2E validation (carry into tasks.md)
- **E2E-001:** first load creates a valid token
- **E2E-002:** reload keeps it
- **E2E-003:** corrupt value is replaced
- **E2E-004:** blocked storage still renders
- **E2E-005:** no request carries the token

## Out of scope
Health settings and screening, backend calls, session history, and any UI.

## Flag for the owner — RESOLVED 2026-12-31
Health settings have no phase in the roadmap. **Owner decision (delegated to Claude, 2026-12-31):** they get a dedicated phase slot — "Phase 1.5: Health Settings" — immediately after Identity and before any tracking work, because screening warnings and adaptation logic are functional safety that the Camera/Hand/Face/Calibration phases depend on. Formalizing it requires a MINOR constitution amendment (v2.1.0, adding the phase) plus a README roadmap line; to be drafted as a follow-up PR. This spec does not include them.