# Research — Identity (Anonymous Token)

All decisions below were resolved without external research agents: the feature is small,
the technologies are native browser APIs, and the ambiguities were settled by the
clarification session (2026-12-31). Format per plan template: Decision / Rationale /
Alternatives considered.

## 1. UUID generation

- **Decision:** Use `crypto.randomUUID()` when available; otherwise construct a canonical
  lowercase RFC-4122 v4 UUID from `crypto.getRandomValues()` (set version nibble `4` and
  variant nibble `[89ab]`).
- **Rationale:** `crypto.randomUUID()` is only exposed in secure contexts (HTTPS or
  localhost). The spec's edge case "Insecure HTTP on a LAN device" requires the app not to
  crash. `getRandomValues` is available in every context and can produce the exact same
  canonical format, satisfying FR-002's Web Crypto mandate.
- **Alternatives considered:** `Math.random()`-based UUIDs (rejected — violates the
  Web Crypto requirement of FR-002/constitution and offers weaker entropy); the `uuid`
  npm package (rejected — unnecessary dependency; native APIs suffice and the constitution
  pins versions tightly).

## 2. Token validation pattern

- **Decision:** Strict, case-sensitive regex for canonical lowercase UUID v4:
  `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/`, stored in
  `src/constitution/constants.ts` as `UUID_V4_PATTERN` (FR-008).
- **Rationale:** Clarification Q2 (2026-12-31) chose strict canonical form — exactly what
  `crypto.randomUUID()` produces. Uppercase, other versions, or any other value is invalid
  and replaced (FR-002, edge case "Corrupt or empty value").
- **Alternatives considered:** Case-insensitive validation (rejected per Q2); validating
  via a UUID library (rejected — dependency for one regex).

## 3. Storage safety

- **Decision:** Every `localStorage` read/write is wrapped in try-catch via
  `src/utils/storage.ts` (`safeGet`/`safeSet`). On any throw, the app uses one in-memory
  token for that page session with no user-facing error (FR-004).
- **Rationale:** `localStorage` throws `SecurityError` in private browsing / blocked-cookie
  contexts and quota errors on writes; upfront feature detection cannot catch per-call
  throws, so try-catch at the call site is the only reliable guard. This mirrors the
  constitution's Principle V graceful-degradation philosophy.
- **Alternatives considered:** Feature-detect storage once at load (rejected — detection
  misses per-call failures); IndexedDB fallback (rejected — out of scope, adds async
  complexity for a single string).

## 4. Two-tab first-visit convergence

- **Decision:** After saving a newly created token, re-read `theratrac_token`; if the
  stored value differs and is valid, adopt it (FR-009). The rare millisecond race window
  resolves on reload.
- **Rationale:** Clarification Q1 (2026-12-31) chose best-effort convergence — foundation-
  simple, honors the spec's edge-case promise as written.
- **Alternatives considered:** `storage` event listeners for immediate cross-tab switching
  (rejected per Q1 — added complexity for an anonymous token with no backend);
  last-write-wins with no re-read (rejected — contradicts Q1).

## 5. Test strategy

- **Decision:** Vitest + jsdom + @testing-library/react (all exact-pinned dev
  dependencies). E2E-001..005 map 1:1 to co-located test cases in
  `src/hooks/useAnonymousToken.test.ts`. SC-003 is verified by spying on
  `fetch`/`XMLHttpRequest`/`WebSocket`/`sendBeacon` and asserting zero app-originated
  calls during load.
- **Rationale:** The host machine is memory-constrained; jsdom covers DOM, storage, and
  rendering without multi-hundred-MB browser downloads. The constitution's permanent
  structure declares no `tests/` root, so tests are co-located inside declared
  directories (no amendment needed).
- **Alternatives considered:** Playwright (rejected for this phase — heavy browser
  downloads under current memory pressure; can be introduced in the Camera phase if
  real-browser E2E becomes necessary); no automated tests (rejected — the spec mandates
  E2E-NNN validation per the owner's AGENT.md workflow).

## 6. Wiring point

- **Decision:** `App.tsx` calls `useAnonymousToken()` on mount; the token lives in React
  state and is never rendered, logged, or passed to any network call (FR-007).
- **Rationale:** The constitution reserves `src/hooks/useAnonymousToken.ts` for exactly
  this purpose; `App.tsx` is the declared root component.
- **Alternatives considered:** Token creation in `main.tsx` (rejected — the hook is the
  reserved home; main.tsx stays a thin mount); a module-level singleton (rejected —
  harder to test and violates the hook-first structure).