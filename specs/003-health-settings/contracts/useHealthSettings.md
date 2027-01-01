# Contract: useHealthSettings Hook

The single typed hook this phase exposes (spec: "exposes them through one typed hook").
Later phases consume it for adaptation and warnings; they never touch
`theratrac_health` storage directly. This keeps the FR-008 privacy guarantee auditable
at one point.

## Location

`src/hooks/useHealthSettings.ts` (reserved directory per constitution Article 3).

## Signature

```ts
export interface UseHealthSettingsResult {
  /** Current valid answers — from storage, or from memory when storage failed. */
  settings: TheraTracHealthSettings;
  /** True when storage is unavailable: answers last only until the page is closed (FR-006). */
  storageFailed: boolean;
  /** Record one answer; persists via safeSet; invalid values are never stored. */
  setAnswer: <K extends keyof TheraTracHealthSettings>(
    field: K,
    value: NonNullable<TheraTracHealthSettings[K]>
  ) => void;
  /** Remove one answer (field becomes absent); persists via safeSet. */
  clearAnswer: (field: keyof TheraTracHealthSettings) => void;
  /** Remove the whole key; the UI must obtain in-page confirmation first (FR-007). */
  deleteAll: () => void;
}

export function useHealthSettings(): UseHealthSettingsResult;
```

## Behavior contract

1. **Load:** reads `HEALTH_STORAGE_KEY` via `safeGet`; parses and sanitizes field by
   field per the data-model allowlists (FR-005). Load failure or bad JSON yields empty
   settings — never a crash (E2E-006).
2. **setAnswer / clearAnswer:** update state, then write the whole sanitized object via
   `safeSet`. If the write fails, `storageFailed` becomes `true` and answers remain in
   memory for the page session (FR-006); the UI shows its plain-language notice.
3. **deleteAll:** removes the key via `safeRemove`. Callers MUST obtain in-page
   confirmation before invoking (FR-007); the hook itself does not render UI.
4. **Privacy:** the hook performs no network access of any kind (FR-008); nothing it
   holds is logged, exported, or included in `SessionPayload`.
5. **Strictness:** every field of the result is typed; no `any` crosses this boundary
   (constitution prohibition).

## Consumers (later phases — not built here)

| Consumer phase | Uses |
|---|---|
| Phase 3 Camera / 4 Hand / 5 Face | `settings.seizuresOrLightSensitivity` (suppress celebrations/motion), `settings.tremor` (smoothing + hold tolerance — values TBD) |
| Phase 6 Calibration | `settings.handStiffnessOrPain`, `settings.recentHandOrFaceSurgery` (warnings before exercises) |
| Phase 7 Session Intelligence | `settings.ageBand` (rest prompts — values TBD), `settings.affectedSide` (progress labels) |

## Validation

Covered by `src/hooks/useHealthSettings.test.ts` — E2E-001..007 (see quickstart.md).