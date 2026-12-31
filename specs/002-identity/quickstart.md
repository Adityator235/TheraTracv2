# Quickstart Validation Guide — Identity (Anonymous Token)

## Prerequisites

- Node.js 18+ and npm
- Dependencies installed (`npm install`) — includes exact-pinned `vitest`, `jsdom`,
  `@testing-library/react` (dev)

## Automated validation (E2E-001..005)

```bash
npm run test
```

**Expected:** all tests pass —

| Test | Covers |
|---|---|
| first load with empty storage creates a valid canonical UUID v4 and saves it | E2E-001, SC-001 |
| 20 consecutive mounts keep the identical token | E2E-002, SC-002 |
| corrupt/uppercase/non-v4 value is replaced with a new valid token | E2E-003 |
| storage reads and writes throwing still renders the wordmark with zero errors | E2E-004, SC-004 |
| zero app-originated `fetch`/`XMLHttpRequest`/`WebSocket`/`sendBeacon` calls during load | E2E-005, SC-003 |

## Manual browser validation

```bash
npm run dev
```

1. Open http://localhost:5173 — the TheraTrac wordmark renders (page unchanged).
2. DevTools → Application → Local Storage → `theratrac_token` holds a canonical lowercase
   UUID v4.
3. Reload 20× — the value never changes (SC-002).
4. Set the value to `not-a-uuid`, reload — it is replaced with a valid token (E2E-003).
5. DevTools → Network — no app-originated request carries the token or targets a backend
   (SC-003; Vite HMR traffic is excluded per the Q3 clarification).
6. Production check: `npm run build && npm run preview` — open the preview URL; same
   results with zero HMR traffic.

## Blocked-storage simulation (E2E-004)

- Open the app in a private/incognito window with site data blocked, or run the automated
  test that makes `localStorage` accessors throw.
- **Expected:** wordmark renders, no console errors, no user-facing message; the session
  uses an in-memory token.

## Pass criteria

All five E2E items pass automatically and the six manual steps behave as described.