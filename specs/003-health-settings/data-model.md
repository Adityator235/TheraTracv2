# Data Model — Health Settings (Phase 1.5)

Single entity this phase, ratified by Amendment 001 (constitution v2.2.0). No
relationships — health settings are independent of the token, sessions, and
preferences records.

## Entity: TheraTracHealthSettings

Stored as one JSON object under localStorage key `theratrac_health`
(`HEALTH_STORAGE_KEY` in `src/constitution/constants.ts`). Every field is optional;
unanswered means the field is **absent**, not `false` (FR-002).

| Field | Type | UI offers | Allowlist (FR-005) |
|---|---|---|---|
| `ageBand` | `AgeBand` | `18_44`, `45_64`, `65_74`, `75_plus` — `under_18` is **hidden** until scope/supervision/consent are decided (clarification Q1); the enum value remains ratified and validation-accepted | the five `AgeBand` values |
| `affectedSide` | `'left' \| 'right' \| 'bilateral'` | Left / Right / Both | those three values |
| `handStiffnessOrPain` | `boolean` | Yes / No | `true`, `false` |
| `recentHandOrFaceSurgery` | `boolean` | Yes / No | `true`, `false` |
| `seizuresOrLightSensitivity` | `boolean` | Yes / No | `true`, `false` |
| `tremor` | `boolean` | Yes / No | `true`, `false` |

```ts
type AgeBand = 'under_18' | '18_44' | '45_64' | '65_74' | '75_plus';

interface TheraTracHealthSettings {
  ageBand?: AgeBand;
  affectedSide?: 'left' | 'right' | 'bilateral'; // absent means unsure
  handStiffnessOrPain?: boolean;
  recentHandOrFaceSurgery?: boolean;
  seizuresOrLightSensitivity?: boolean;
  tremor?: boolean;
}
```

## Validation rules (FR-005)

On load, the stored value is parsed and sanitized **field by field**:

1. Unparseable JSON, or JSON that is not a non-null object → start fresh; no field kept.
2. Each field is kept only if its value is in that field's allowlist (table above);
   anything else for that field is dropped.
3. Valid fields survive alongside invalid ones — one bad field never discards the rest.
4. Unknown fields in the stored object (not in the six) are dropped.

## Answer semantics (FR-002)

| Patient action | Stored result |
|---|---|
| Never answered / cleared | field absent |
| "Yes" (boolean questions) | `true` |
| "No" (boolean questions) | `false` |
| Enum choice | exact ratified string value |

## State transitions

```
ABSENT ──answer──> STORED (validated on next load) ──clear──> ABSENT
   │                     │
   │                     └── "Delete all" (in-page confirmation, FR-007) ──> KEY REMOVED
   └── storage failed ──> IN-MEMORY (page session only + plain-language notice, FR-006)
```

- **Persistence:** every accepted answer/clear writes the whole sanitized object via
  `safeSet`; "delete all" removes the key via `safeRemove`.
- **Failure mode:** when writes fail, answers live in React state for the page session;
  the screen states plainly that they last only until the page is closed (FR-006).

## Privacy invariants (FR-008; Amendment 001 rules 2 & 5)

- The record never appears in `SessionPayload`, any network call, a log, or an export.
- Answers change only warnings, intensity, or presentation — never diagnosis or
  treatment recommendations.
- The record is independent of `theratrac_token`: clearing browser data or deleting
  health answers has no effect on identity or other records.

## Handed to later phases (not built here)

`useHealthSettings` exposes `settings` + `storageFailed` (see
`contracts/useHealthSettings.md`). Later phases map answers to behaviors: age band →
rest prompts (values TBD with a therapist); affected side → progress labels; stiffness/
pain or surgery → repeated warnings; seizures/light sensitivity → no celebrations or
nonessential motion; tremor → more smoothing + hold tolerance (values TBD).