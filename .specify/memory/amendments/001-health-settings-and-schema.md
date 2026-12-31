# TheraTrac Constitution: Proposed Amendment 001 — Optional Local Health Settings & Schema Extensions

**Status:** RATIFIED 2026-12-31 (owner-merged via PR #1)
**Version:** 1.0.0 → 2.0.0 (major — this amendment narrows the "zero user profile systems" prohibition)
**Drafted:** 2026-12-30
**Applies to:** `.specify/memory/constitution.md`
**Companion diff:** `CLAUDE.md` (storage keys + data shapes), included in the same PR

## Why

New owner requirements (bilateral sessions, patient age, medical screening, more face
movements) conflict with the current profile rule and data schema. This amendment
resolves the conflict without opening any account, identity, or network surface.

## Version rationale

This is a MAJOR bump (2.0.0) because it narrows a core prohibition: the "zero user
profile systems" statement in Principle I. Per the constitution's versioning policy,
narrowing or redefining a principle is a MAJOR change. Every other absolute rule is
untouched: no accounts, no identity, no registration, no login, no email, no password.

## Amendment 1: Optional local health settings

Replace the "zero user profile systems" statement in Principle I with:

> TheraTrac has no accounts, identity, registration, login, email or password. It MAY
> store optional health settings on the patient's device, solely to adapt exercises and
> show safety warnings.

Health settings MUST:

1. Be optional and skippable, with every exercise still reachable.
2. Stay on the device: never in `SessionPayload`, any network call, a log or an export.
3. Use tap targets of at least `MINIMUM_TOUCH_TARGET_PX` (48) and keyboard controls.
   No free text, birthdate or slider.
4. Be viewable, editable and deletable from within the app. The settings UI lives in
   `src/pages/Settings.tsx`.
5. Change only warnings, intensity or presentation. They never diagnose or recommend
   treatment.

New type and storage key (`theratrac_health`):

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

| Answer | What the app does |
|---|---|
| Age band | Sets default rest prompts (values TBD with a therapist) |
| Affected side | Labels progress as affected or unaffected side |
| Stiffness or pain | Warns the patient not to force movement |
| Recent surgery | Asks the patient to get clinician clearance first |
| Seizures or light sensitivity | Turns off celebrations and nonessential motion |
| Tremor | Uses more movement smoothing and hold tolerance |

## Amendment 2: Data schema (extend-only)

Add to `TheraTracSession`:

```ts
pairId?: string;               // links the right and left sessions
handedness?: 'left' | 'right'; // which hand this session trained
faceMovement?: 'eyebrow_raise' | 'smile' | 'mouth_open' | 'lip_pucker';
```

- `faceMovement` applies only when `exerciseType` is `'face_symmetry'`. Absent means
  `'smile'`.
- Blink is deferred (fast movement, risky with spasticity). Cheek puff is deferred
  until measurement reliability is verified.
- Existing records stay valid. No field or `exerciseType` value changes.
- Each hand is its own session. A partly finished pair is kept.
- Calibration is stored per exercise, and per hand or face movement. Add `faceMovement?`
  to `TheraTracCalibration`.
- `SessionPayload` is unchanged.
- Per-movement range and hold-time rules are NOT defined here; they belong to the face
  therapy spec (R5). This amendment keeps only the global noise-floor rule
  (Amendment 3).

## Amendment 3: Safety

> Screening MUST tell the patient: new face drooping, arm weakness or speech difficulty
> is an emergency. Call emergency services immediately.

> A repetition MUST exceed a minimum movement above tracking noise
> (`MINIMUM_REP_MOVEMENT_THRESHOLD`), in addition to the personal-maximum threshold.

## New constants (names only — values TBD with a therapist)

Named here so the specs and `src/constitution/constants.ts` can reference them. Values
are deliberately unset until a physical or occupational therapist reviews the screening
table and thresholds. Do not invent values.

- `MINIMUM_REP_MOVEMENT_THRESHOLD` — minimum movement above tracking noise for a rep to
  count (Amendment 3). Value: TBD with therapist.
- `REST_PROMPT_INTERVAL_MS` — rest prompt cadence; per-age-band values TBD. Value: TBD
  with therapist.
- `TREMOR_SMOOTHING_FACTOR` — movement smoothing when tremor is flagged. Value: TBD
  with therapist.
- `TREMOR_HOLD_TOLERANCE_MS` — hold tolerance when tremor is flagged. Value: TBD with
  therapist.

## Open before ratification

- [ ] Are patients under 18 in scope? If not, remove `under_18`. If so, define
      supervision and consent requirements. (LEFT OPEN per owner, 2026-12-30)
- [ ] A physical or occupational therapist reviews the screening table and thresholds.
- [x] Owner approves by pull request (1 approval, no direct push to `main`) — merged via PR #1, 2026-12-31.

## On ratification

When the owner approves the PR: apply Amendments 1–3 to
`.specify/memory/constitution.md`, bump the version to 2.0.0, and the companion
`CLAUDE.md` diff (included in this PR) becomes authoritative. The project brief is
updated only after approval.