# Quickstart Validation Guide — Health Settings (Phase 1.5)

## Prerequisites

- Node.js 18+ and npm
- Dependencies installed (`npm install`) — no new packages this phase

## Automated validation (E2E-001..007)

```bash
npm run test
```

**Expected:** all tests pass —

| Test | Covers |
|---|---|
| partial answers persist across reload; only answered fields stored | E2E-001, SC-001 |
| skipping stores nothing and blocks nothing | E2E-002, SC-004 |
| clear one answer and delete all (with in-page confirmation) work; storage matches after each step | E2E-003 |
| emergency text always visible; stiffness/pain and surgery warnings appear on "Yes" | E2E-004 |
| no request or log contains health data (spies on fetch/XHR/WebSocket/sendBeacon + console) | E2E-005, SC-002 |
| blocked or corrupt storage never crashes the page; answers fall back to memory with a plain-language notice | E2E-006 |
| every task completable with the keyboard alone; save/delete/warning changes announced in ARIA live regions | E2E-007, SC-003, FR-013 |

## Manual browser validation

```bash
npm run dev
```

1. Open http://localhost:5173 — the wordmark page shows a temporary Settings button
   (≥ 48px target).
2. Click it (or Tab+Enter) — the six-question screen appears; the emergency message
   ("New face drooping, arm weakness or trouble speaking is an emergency. Call
   emergency services now.") is visible before the first question.
3. Answer one or more questions — each answer persists; reload — answers survive
   (SC-001). Skipping questions stores nothing for them.
4. The `under_18` age band is NOT offered (hidden until scope is decided).
5. Clear one answer — it disappears; storage reflects it.
6. "Delete all" — an in-page confirmation appears; confirming removes everything.
7. Keyboard-only pass: complete steps 2–6 without a mouse (SC-003).
8. DevTools → Network — no request carries health data (SC-002).
9. DevTools → Application → Local Storage — `theratrac_health` holds only valid,
   answered fields.

## Blocked-storage simulation (E2E-006)

- Open the app with site data blocked (private window with blocking), or run the
  automated test that makes storage accessors throw.
- **Expected:** the screen renders, answers stay in memory, and a plain-language notice
  says they last only until the page is closed. No crash, no silent loss.

## Pass criteria

All seven E2E items pass automatically and the nine manual steps behave as described.