# Data Model — Identity (Anonymous Token)

Single entity this phase. No relationships, no persistence beyond one localStorage key.

## Entity: AnonymousToken

| Field | Type | Rules |
|---|---|---|
| value | string | Canonical lowercase RFC-4122 UUID v4, validated by `UUID_V4_PATTERN` (constants.ts). Generated via `crypto.randomUUID()` or the `getRandomValues` fallback. Never derived from device/browser/patient data (FR-005). Never displayed or logged (FR-007). |
| storageKey | string | `theratrac_token` — the constitution's localStorage key registry; constant `TOKEN_STORAGE_KEY` in constants.ts (FR-008). |
| persistence | localStorage \| in-memory | localStorage when available; in-memory for the page session when storage throws (FR-004). |

## Lifecycle / state transitions

```
ABSENT ──create──> GENERATED ──save──> SAVED ──re-read (FR-009)──> ADOPTED (stored value, if valid & different)
   │                                          │
   │                                          └── storage threw ──> IN-MEMORY (page session only, no error shown)
   └── valid token found ──> REUSED (never replaced, FR-003)
```

- **ABSENT → GENERATED:** value missing or fails `UUID_V4_PATTERN` (FR-002).
- **GENERATED → SAVED:** write via `safeSet`; a throw routes to IN-MEMORY (FR-004).
- **SAVED → ADOPTED:** re-read after write; adopt the stored value when it differs and is
  valid (FR-009, two-tab best-effort convergence).
- **REUSED:** a valid stored token is returned as-is and never replaced (FR-003).
- **Corrupt/empty value:** treated as ABSENT — replaced with a new token (edge case).

## Validation rules (from requirements)

1. Missing or invalid value → create + save (FR-002).
2. Valid canonical v4 → keep (FR-003).
3. Uppercase / non-v4 / garbage → invalid → replace (FR-002 + Q2 clarification).
4. Storage read/write throws → in-memory token, zero user-facing errors (FR-004).
5. No network call may ever receive the token (FR-006, FR-007, SC-003).

## Out of scope (this phase)

Health settings (`theratrac_health`), sessions (`theratrac_sessions`), calibration
(`theratrac_calibration`), preferences (`theratrac_preferences`) — all reserved by the
constitution for later phases; this feature touches only `theratrac_token`.