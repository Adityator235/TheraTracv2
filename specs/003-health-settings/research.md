# Research — Health Settings (Phase 1.5)

All decisions below were resolved from the ratified constitution (v2.2.0), the
clarification session (2026-12-31), and existing scaffold code. Format per plan
template: Decision / Rationale / Alternatives considered.

## 1. Storage layer

- **Decision:** Reuse the existing `safeGet`/`safeSet` wrappers from
  `src/utils/storage.ts` and add one new wrapper `safeRemove(key): boolean` for
  "delete all" (FR-007). The key `theratrac_health` becomes `HEALTH_STORAGE_KEY` in
  `src/constitution/constants.ts` (FR-004).
- **Rationale:** FR-004 mandates the safe wrappers; they are already tested (identity
  phase). `removeItem` can throw like the other methods, so it needs the same
  try-catch guard.
- **Alternatives considered:** A new health-specific storage module (rejected —
  duplicates tested code); raw `localStorage` calls (rejected — violates FR-004 and
  would crash on blocked storage, E2E-006).

## 2. Validation of stored values (FR-005)

- **Decision:** Per-field allowlist validation on load: parse the stored JSON; for each
  field, keep it only if its value is in that field's allowlist (`ageBand`: the five
  ratified enum values; `affectedSide`: `left`/`right`/`bilateral`; the four boolean
  fields: `true`/`false`); drop anything else. Unparseable or non-object JSON → start
  fresh (no field kept). Valid fields survive alongside invalid ones.
- **Rationale:** FR-005 says invalid values MUST be ignored while valid ones are kept —
  field-by-field sanitization is the direct reading. Allowlists come from the ratified
  types, not invented values.
- **Alternatives considered:** Reject the whole record on any invalid field (rejected —
  violates "keeping the valid ones"); zod/validation library (rejected — new dependency
  for six fields).

## 3. Under-18 handling (clarification Q1)

- **Decision:** The `AgeBand` type keeps `under_18` (ratified by Amendment 001 — the
  schema is extend-only and was never narrowed). The UI renders only the four adult
  bands (`18_44`, `45_64`, `65_74`, `75_plus`) until scope, supervision, and consent are
  decided. Validation still accepts `under_18` as a valid stored value (it is a ratified
  enum member), it is simply never offered.
- **Rationale:** Owner decision 2026-12-31: keep the enum, hide the UI choice. Hiding
  requires no amendment; removing the enum value would.
- **Alternatives considered:** Remove `under_18` now (rejected — requires an amendment
  and the owner deferred the scope decision); show it (rejected — supervision/consent
  requirements are undefined).

## 4. UI controls (clarification Q4)

- **Decision:** Plain accessible Tailwind choice buttons — each question is a labeled
  group of buttons (radio-group semantics via `role="radiogroup"`/`role="radio"` or
  native button semantics with `aria-pressed`), each ≥ 48px, plus a per-question clear
  control. No 21st.dev or shadcn dependency.
- **Rationale:** Owner decision 2026-12-31; the constitution explicitly allows "Custom
  Tailwind components — gap-filling where 21st.dev has no suitable component," and
  choice buttons are exactly that. R10 (component-source design language) stays a
  Phase 2 decision.
- **Alternatives considered:** Pull 21st.dev components now (rejected — R10 undecided;
  adds a sourcing workflow for six buttons); shadcn (rejected — same, and would need a
  stack amendment).

## 5. Reaching Settings (FR-014, clarification Q2)

- **Decision:** A temporary button on the wordmark page toggles local state in
  `App.tsx` between the wordmark view and the `<Settings />` view. No router.
  Settings includes a way back to the wordmark.
- **Rationale:** Owner decision 2026-12-31. `react-router` would be a stack addition
  requiring an amendment; local state is minimal, reversible, and sufficient for two
  views. Phase 2 UI replaces this with real navigation.
- **Alternatives considered:** Add react-router (rejected — amendment + scope creep);
  defer the phase until navigation exists (rejected — the settings screen would be
  unreachable, defeating the phase).

## 6. High-contrast toggle (Amendment 003)

- **Decision:** Not built in this phase. The Amendment 003 deferral clause applies: the
  toggle is implemented in Phase 2 UI. This screen still meets AAA contrast (7.0:1 /
  4.5:1) for all text, per the binding interim safeguard.
- **Rationale:** Owner decision 2026-12-31 ("UI at the end"); Amendment 003 is merged
  (PR #6), so the deferral is ratified, not pending.
- **Alternatives considered:** Build a minimal toggle now (rejected by the owner —
  speculative design work before content exists).

## 7. "Delete all" confirmation (FR-007)

- **Decision:** An in-page two-step confirmation: the delete button reveals a confirmation
  prompt within the page (with its own buttons, ≥ 48px, keyboard-operable); confirming
  removes the `theratrac_health` key via `safeRemove` and announces the result in an ARIA
  live region. No `window.confirm`.
- **Rationale:** FR-007 says "in-page confirmation." `window.confirm` is a browser
  dialog: not stylable to AAA contrast, interrupts keyboard flow unpredictably, and is
  awkward to test deterministically.
- **Alternatives considered:** `window.confirm` (rejected — above); delete without
  confirmation (rejected — violates FR-007).

## 8. Storage-failure behavior (FR-006)

- **Decision:** When `safeSet`/`safeRemove` report failure, answers stay in React state
  for the page session, and the screen shows a plain-language notice that they last only
  until the page is closed. The notice is announced in an ARIA live region and does not
  block any action.
- **Rationale:** FR-006 mandates both the in-memory fallback and the plain statement.
  This is stricter than Principle V's silence because the patient is explicitly told —
  appropriate here since the answers would otherwise be lost.
- **Alternatives considered:** Silent in-memory fallback (rejected — FR-006 requires
  saying plainly); retry loops (rejected — unnecessary complexity for one key).

## 9. Answer semantics (FR-002)

- **Decision:** Unanswered = field absent (`undefined`). Answering "No" to a boolean
  question = `false`. Answering "Yes" = `true`. Clearing = absent again. Enum answers
  store the exact ratified string values.
- **Rationale:** FR-002: "Unanswered means the field is absent, not `false`" — this
  distinguishes the three states (absent / false / true) so later phases can tell
  "didn't answer" from "answered no."
- **Alternatives considered:** Treat "No" as absent (rejected — loses the explicit
  answer and contradicts FR-002's distinction).

## 10. Animation

- **Decision:** No animation in this phase. Warnings, notices, and view switches appear
  instantly.
- **Rationale:** Principle IV permits animation but does not require it; instant
  rendering is trivially `prefers-reduced-motion`-compliant and keeps the phase focused
  on function (owner: "functionality matters more").
- **Alternatives considered:** Framer Motion entrance transitions (rejected — cosmetic,
  belongs to Phase 2 UI).

## 11. Typed hook contract

- **Decision:** One hook, `useHealthSettings`, per the spec's "exposes them through one
  typed hook." Contract documented in `contracts/useHealthSettings.md`. Later phases
  consume `settings` and `storageFailed` for adaptation; they never touch storage
  directly.
- **Rationale:** Single consumption point keeps the on-device guarantee auditable
  (FR-008) and matches the constitution's reserved `src/hooks/` location.
- **Alternatives considered:** Exposing raw storage helpers to pages (rejected — scatters
  validation and risks FR-008 violations).