<!--
  Sync Impact Report — Constitution v2.3.0
  ==========================================
  Version change: 2.2.0 → 2.3.0 (Amendment 004 — roadmap reorder: UI last,
    functionality first; PROPOSED, owner approval via PR ratifies)
  Amendment 003: 2.1.0 → 2.2.0 (high-contrast toggle deferred to Phase 2 UI;
    owner-merged via PR #6, 2026-12-31)
  Amendment 002: 2.0.0 → 2.1.0 (Phase 1.5 Health Settings roadmap slot;
    owner-merged via PR #5, 2026-12-31)
  Amendment 001: 1.0.0 → 2.0.0 (optional local health settings and schema
    extensions; narrows the zero-user-profile-systems prohibition; owner-merged
    via PR #1, 2026-12-31)
  Initial ratification: (none) → 1.0.0 (2026-07-13)
  Modified principles: N/A (first version)
  Added sections:
    - Core Principles (5 principles from Articles 1, 7, 8, 9)
    - Additional Constraints (6 sections from Articles 2, 3, 4, 5, 6, 10, 11)
    - Governance (from Article 12)
  Removed sections: None
  Templates requiring updates:
    - .specify/templates/plan-template.md — Constitution Check section is generic placeholder; aligns with constitution ✅
    - .specify/templates/spec-template.md — Requirements use generic FR-xxx pattern; aligns with constitution ✅
    - .specify/templates/tasks-template.md — Task structure is generic; aligns with constitution ✅
    - No command files found in .specify/templates/commands/ ✅
  Follow-up TODOs:
    - TODO(RATIFICATION_DATE): Confirm exact ratification date; using 2026-07-13 as inception date
    - TODO(PRODUCTION_URLS): Replace [railway-deployment-url] and [vercel-deployment-url] placeholders in Article 10 when deployment URLs are known
-->

# TheraTrac Constitution

## Core Principles

### I. Privacy & Local-First Absolute

TheraTrac is a local-first, privacy-absolute stroke rehabilitation assistant. Camera frames, pixel buffers, ImageData objects, and raw landmark coordinate arrays MUST NEVER be assigned to a variable that is passed to any fetch, axios, WebSocket, or network function. TheraTrac has no accounts, identity, registration, login, email or password. It MAY store optional health settings on the patient's device, solely to adapt exercises and show safety warnings (see Optional Local Health Settings below). The core thesis is non-negotiable: TheraTrac does not trust self-reported progress. It uses on-device computer vision to generate mathematical proof that a patient's body reached the required physical positions. Every architectural decision exists to serve that thesis.

### II. Patient-First Accessibility

Users are stroke recovery patients who may experience hemiparesis, visual field deficits, cognitive fatigue, tremor, and reduced fine motor control. Every interface decision, every animation choice, and every interaction pattern MUST be evaluated against the question: does this work for someone with these conditions? All interactive elements MUST meet 48×48 pixel minimum touch target. All body text MUST meet 18px minimum font size. All text MUST meet WCAG 2.1 AAA contrast ratios (7.0:1 normal, 4.5:1 large). All interactive elements MUST be keyboard navigable with visible focus indicators. All dynamic content (rep counters, symmetry scores, state changes) MUST be announced via ARIA live regions. All images and icons MUST have descriptive ARIA labels. All animations MUST respect the prefers-reduced-motion media query and disable non-essential motion when set. High contrast mode toggle MUST be accessible from every page without navigation (Amendment 003: the toggle is implemented in Phase 2 UI; until the toggle ships, every shipped UI MUST continue to meet the AAA contrast ratios above — the deferral reschedules the toggle, it does not weaken the contrast requirement).

### III. Clinical Correctness Priority Hierarchy

The following priority hierarchy is inviolable and MUST NOT be inverted by any phase, component, or pull request:

1. Functional correctness of clinical tracking logic — ABSOLUTE PRIORITY
2. Accessibility compliance for motor-impaired users — MANDATORY
3. Visual appeal and motion design — IMPORTANT BUT SUBORDINATE

No feature, no shortcut, and no deadline may override this hierarchy.

### IV. Animation Governance

All motion in TheraTrac is governed by Framer Motion exclusively. Raw CSS transitions and CSS keyframe animations are prohibited in component files. Spring stiffness is 300; spring damping is 30; target frame rate is 60fps. Animations are permitted for page/component entrance and exit transitions, rep counter increment celebrations, symmetry score gauge movement, overlay appearances and dismissals, and progress chart reveals. Animations are prohibited for any motion that could cause photosensitive seizures, looping animations that play without user interaction, or motion that competes with the camera feed for visual attention.

### V. Backend Graceful Degradation

The frontend MUST treat the backend as an enhancement, never a dependency. Every session completion POST to the FastAPI endpoint MUST be wrapped in a try-catch. On success: session marked as synced in localStorage. On any failure (timeout, network error, server error): session stored in localStorage as unsynced, no error shown to the user, UI displays session completion normally. Silent retry may be attempted on next app load. The patient experience MUST NEVER degrade due to backend unavailability.

## Additional Constraints

### Technology Stack Contract

The following technologies are locked. No alternatives, substitutions, or additions are permitted without a formal constitution amendment.

**Frontend Stack:**

| Technology | Purpose | Version Policy |
|---|---|---|
| React | Component framework | Latest stable, locked at init |
| Vite | Build tool and dev server | Latest stable, locked at init |
| TypeScript | Type system | Strict mode enforced, no `any` types permitted |
| Tailwind CSS | Utility styling | Latest stable, locked at init |
| Framer Motion | All animation and transitions | Latest stable, locked at init |
| MediaPipe Tasks-Vision | On-device computer vision | Latest stable, locked at init |
| jsPDF | Client-side PDF generation | Latest stable, locked at init |

**Backend Stack:**

| Technology | Purpose | Version Policy |
|---|---|---|
| Python | Runtime | Exactly 3.11, no other version |
| FastAPI | API framework | Latest stable, locked at init |
| Uvicorn | ASGI server | Latest stable, locked at init |
| Pydantic v2 | Schema validation | v2 specifically, not v1 |

**UI Component Sources:**

| Source | Role |
|---|---|
| 21st.dev registry | Pre-built accessible component primitives |
| UI/UX Pro Max skill | Layout logic, spacing philosophy, hierarchy decisions |
| Custom Tailwind components | Gap-filling where 21st.dev has no suitable component |

**Deployment:**

| Environment | Frontend | Backend |
|---|---|---|
| Local Development | Vite on port 5173 | FastAPI on port 8000 |
| Production | Vercel, auto-deploy from main | Railway, auto-deploy from main |

### Repository & Folder Architecture

The following directory structure is permanent. Every file created in every phase MUST be placed according to this structure. No restructuring is permitted without a constitution amendment.

```
theratrac/
├── .env.local                           # Local environment variables, never committed
├── .env.production                      # Production environment variables
├── .gitignore                           # Locks out env files, node_modules, __pycache__
├── package.json                         # Frontend dependencies, exact versions
├── package-lock.json                    # Lockfile, always committed
├── tsconfig.json                        # TypeScript strict configuration
├── vite.config.ts                       # Vite configuration
├── tailwind.config.ts                   # Tailwind configuration with design tokens
├── index.html                           # Vite entry point
│
├── src/
│   ├── main.tsx                         # React root mount
│   ├── App.tsx                          # Root component and router
│   ├── constitution/
│   │   └── constants.ts                 # Every magic number from this constitution
│   ├── components/
│   │   ├── ui/                          # 21st.dev sourced components
│   │   ├── layout/                      # Bento cards, page shells, grid systems
│   │   ├── tracking/                    # Camera, landmark overlay, rep counter display
│   │   ├── dashboard/                   # Progress charts, history views
│   │   ├── feedback/                    # Audio, overlays, prompts, rest screen
│   │   └── shared/                      # Buttons, badges, typography primitives
│   ├── hooks/
│   │   ├── useAnonymousToken.ts         # Token generation and retrieval
│   │   ├── useLocalStorage.ts           # Typed localStorage abstraction
│   │   ├── useVisionPipeline.ts         # MediaPipe unified pipeline manager
│   │   ├── useHandTracker.ts            # Three-state machine and rep counting
│   │   ├── useFaceSymmetry.ts           # Symmetry score calculation
│   │   ├── useCalibration.ts            # Adaptive calibration logic
│   │   ├── useFatigueDetection.ts       # Session fatigue monitoring
│   │   ├── useAudioFeedback.ts          # Web Speech API and tone generation
│   │   └── useSessionExport.ts          # PDF and CSV generation
│   ├── store/
│   │   └── sessionStore.ts              # Global session state management
│   ├── types/
│   │   └── index.ts                     # All TypeScript interfaces and types
│   ├── utils/
│   │   ├── geometry.ts                  # All geometric calculation functions
│   │   ├── storage.ts                   # localStorage read/write utilities
│   │   ├── crypto.ts                    # Token generation utilities
│   │   └── export.ts                    # Report formatting utilities
│   ├── styles/
│   │   └── globals.css                  # Global styles and Tailwind directives
│   └── pages/
│       ├── Home.tsx                     # Landing and exercise selection
│       ├── HandTherapy.tsx              # Hand tracking session page
│       ├── FaceTherapy.tsx              # Facial symmetry session page
│       ├── Dashboard.tsx                # Progress history page
│       └── Settings.tsx                 # Preferences and export page
│
└── backend/
    ├── requirements.txt                 # Python dependencies, exact versions
    ├── main.py                          # FastAPI application entry point
    ├── models/
    │   └── session.py                   # Pydantic schema models
    ├── routers/
    │   └── sessions.py                  # Session completion endpoint
    └── Procfile                         # Railway deployment configuration
```

### Data Schema Contract

The following TypeScript interfaces are permanent. All localStorage operations, all API communications, and all component props related to data MUST conform to these exact shapes. They may only be extended, never modified or narrowed, and only through a constitution amendment.

**Anonymous Token:** `theratrac_token` → string (UUID v4, generated via Web Crypto API)

**Session Record:**

```typescript
interface TheraTracSession {
  id: string                     // UUID v4, generated per session
  anonymousToken: string         // References theratrac_token
  exerciseType: 'hand_open_close' | 'hand_pinch' | 'face_symmetry' | 'bilateral_comparison'
  startTimestamp: number         // Unix milliseconds
  endTimestamp: number           // Unix milliseconds
  repetitionCount: number        // Verified reps only
  precisionScore: number         // 0-100
  symmetryScore: number | null   // 0-100 for face exercises, null for hand exercises
  calibrationBaseline: number    // Personal maximum range at session start
  fatigueTriggered: boolean      // Whether fatigue overlay appeared this session
  repTimestamps: number[]        // Unix milliseconds for each valid rep
  pairId?: string                // Links the right and left hand sessions (Amendment 001)
  handedness?: 'left' | 'right'  // Which hand this session trained (Amendment 001)
  faceMovement?: 'eyebrow_raise' | 'smile' | 'mouth_open' | 'lip_pucker'
}
```

**Session field notes (Amendment 001):** `faceMovement` applies only when `exerciseType` is `'face_symmetry'`; absent means `'smile'`. Blink is deferred (fast movement, risky with spasticity); cheek puff is deferred until measurement reliability is verified. Each hand is its own session; a partly finished pair is kept. Existing records stay valid — no field or `exerciseType` value changed.

**Calibration Record:**

```typescript
interface TheraTracCalibration {
  exerciseType: string
  measuredAt: number             // Unix milliseconds
  maximumRange: number           // Raw landmark distance at personal maximum
  handedness: 'left' | 'right' | 'bilateral' | null
  faceMovement?: 'eyebrow_raise' | 'smile' | 'mouth_open' | 'lip_pucker'
}
```

**User Preferences Record:**

```typescript
interface TheraTracPreferences {
  highContrastMode: boolean
  audioEnabled: boolean
  audioVolume: number            // 0-1
  spokenAnnouncementsEnabled: boolean
  repAnnouncementInterval: number   // Announce every N reps
}
```

**API Payload Contract** (the only data structure permitted to cross the network boundary):

```typescript
interface SessionPayload {
  anonymousToken: string
  exerciseType: string
  repetitionCount: number
  precisionScore: number
}
```

**Backend Enforcement:** The FastAPI backend MUST reject any payload that does not conform exactly to the `SessionPayload` Pydantic model with a 422 Unprocessable Entity response. No partial acceptance.

**CORS:** Allowed origins restricted to localhost in development and the exact Vercel production domain in production. Wildcard origins are prohibited.

**localStorage Key Registry:**

| Key | Type |
|---|---|
| `theratrac_token` | string |
| `theratrac_sessions` | TheraTracSession[] |
| `theratrac_calibration` | TheraTracCalibration[] |
| `theratrac_preferences` | TheraTracPreferences |
| `theratrac_health` | TheraTracHealthSettings (Amendment 001) |

### Optional Local Health Settings (Amendment 001)

Health settings MUST:

1. Be optional and skippable, with every exercise still reachable.
2. Stay on the device: never in `SessionPayload`, any network call, a log or an export.
3. Use tap targets of at least `MINIMUM_TOUCH_TARGET_PX` (48) and keyboard controls. No free text, birthdate or slider.
4. Be viewable, editable and deletable from within the app. The settings UI lives in `src/pages/Settings.tsx`.
5. Change only warnings, intensity or presentation. They never diagnose or recommend treatment.

```typescript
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

Open scope item: whether patients under 18 are in scope remains undecided (see the amendment document).

### Safety (Amendment 001)

- Screening MUST tell the patient: new face drooping, arm weakness or speech difficulty is an emergency. Call emergency services immediately.
- A repetition MUST exceed a minimum movement above tracking noise (`MINIMUM_REP_MOVEMENT_THRESHOLD`), in addition to the personal-maximum threshold.

### Mathematical & Algorithmic Constants

All numerical constants governing TheraTrac's clinical logic are defined exclusively in `src/constitution/constants.ts`. Magic numbers in component or hook files are a constitution violation.

**Hand Tracking:**

| Constant | Value | Description |
|---|---|---|
| `HAND_LANDMARK_COUNT` | 21 | Number of hand landmarks |
| `HAND_CONFIDENCE_THRESHOLD` | 0.7 | Minimum confidence for landmark detection |
| `HAND_STATE_OPEN_THRESHOLD` | 0.35 | Fingertip-to-palm ratio for open state |
| `HAND_STATE_CLOSED_THRESHOLD` | 0.15 | Fingertip-to-palm ratio for closed state |
| `HAND_PINCH_THRESHOLD` | 0.05 | Thumb-to-index distance for pinch state |
| `BILATERAL_SYMMETRY_WEIGHT` | 1.0 | Equal weighting both hands |

**Facial Tracking:**

| Constant | Value | Description |
|---|---|---|
| `FACE_LANDMARK_COUNT` | 468 | Number of face landmarks |
| `FACE_CONFIDENCE_THRESHOLD` | 0.7 | Minimum confidence for landmark detection |
| `MOUTH_CORNER_LEFT_INDEX` | 287 | Left mouth corner landmark index |
| `MOUTH_CORNER_RIGHT_INDEX` | 57 | Right mouth corner landmark index |
| `NOSE_BRIDGE_TOP_INDEX` | 6 | Nose bridge top landmark index |
| `NOSE_BRIDGE_BOTTOM_INDEX` | 197 | Nose bridge bottom landmark index |
| `SYMMETRY_SCORE_FLOOR` | 0 | Minimum symmetry score |
| `SYMMETRY_SCORE_CEILING` | 100 | Maximum symmetry score |

**Symmetry Formula:**

```
Nose Bridge Constant (per frame) = EuclideanDistance(Landmark[6], Landmark[197])
Symmetry Score = 100 × (1 − (|Y[287] − Y[57]| ÷ Nose Bridge Constant))
Clamped to [0, 100]
```

**Calibration:**

| Constant | Value | Description |
|---|---|---|
| `CALIBRATION_DURATION_MS` | 10000 | 10 second calibration window |
| `CALIBRATION_SAMPLE_RATE_MS` | 100 | Sample every 100ms |
| `CALIBRATION_THRESHOLD_PERCENTAGE` | 0.75 | Reps require 75% of personal maximum |

**Fatigue Detection:**

| Constant | Value | Description |
|---|---|---|
| `FATIGUE_BASELINE_REP_COUNT` | 5 | First 5 reps establish baseline velocity |
| `FATIGUE_TIME_THRESHOLD_MULTIPLIER` | 1.5 | 50% slower than baseline triggers warning |
| `FATIGUE_RANGE_DEGRADATION_THRESHOLD` | 0.30 | 30% range reduction triggers warning |

**Accessibility:**

| Constant | Value | Description |
|---|---|---|
| `MINIMUM_TOUCH_TARGET_PX` | 48 | Minimum touch target in pixels |
| `MINIMUM_FONT_SIZE_PX` | 18 | Minimum font size in pixels |
| `WCAG_AAA_CONTRAST_NORMAL` | 7.0 | Contrast ratio for normal text |
| `WCAG_AAA_CONTRAST_LARGE` | 4.5 | Contrast ratio for large text |

**Animation:**

| Constant | Value | Description |
|---|---|---|
| `ANIMATION_SPRING_STIFFNESS` | 300 | Framer Motion spring stiffness |
| `ANIMATION_SPRING_DAMPING` | 30 | Framer Motion spring damping |
| `TARGET_FRAME_RATE` | 60 | Target animation frame rate |

**Pending (Amendment 001 — names only; values TBD with a therapist, do not invent):**

| Constant | Value | Description |
|---|---|---|
| `MINIMUM_REP_MOVEMENT_THRESHOLD` | TBD | Minimum movement above tracking noise for a rep to count |
| `REST_PROMPT_INTERVAL_MS` | TBD | Rest prompt cadence; per-age-band values TBD |
| `TREMOR_SMOOTHING_FACTOR` | TBD | Movement smoothing when tremor is flagged |
| `TREMOR_HOLD_TOLERANCE_MS` | TBD | Hold tolerance when tremor is flagged |

### Design Token System

All visual properties are defined in `tailwind.config.ts`. No color, spacing, or typography value may appear in a component file that is not traceable to this token system.

**Color Palette:**

| Token | Hex | Description |
|---|---|---|
| `background.primary` | #0A0F1E | Near-black with blue undertone |
| `background.surface` | #111827 | Dark grey card surface |
| `background.elevated` | #1F2937 | Slightly lighter card variant |
| `brand.primary` | #2563EB | Clinical blue |
| `brand.primary.hover` | #1D4ED8 | Darker clinical blue |
| `brand.accent` | #10B981 | Recovery green |
| `brand.accent.hover` | #059669 | Deeper recovery green |
| `text.primary` | #F9FAFB | Off-white |
| `text.secondary` | #9CA3AF | Muted grey |
| `text.disabled` | #4B5563 | Dim grey |
| `state.success` | #10B981 | Recovery green |
| `state.warning` | #F59E0B | Amber |
| `state.error` | #EF4444 | Red |
| `state.info` | #3B82F6 | Blue |
| `border.default` | #1F2937 | Default border |
| `border.subtle` | #374151 | Subtle border |

**Typography Scale:**

| Token | Size | Usage |
|---|---|---|
| `text.xs` | 14px | Never for body content |
| `text.sm` | 16px | Never for body content |
| `text.base` | 18px | Minimum body text size |
| `text.lg` | 20px | — |
| `text.xl` | 24px | — |
| `text.2xl` | 30px | — |
| `text.3xl` | 36px | — |
| `text.4xl` | 48px | Hero and rep counter display |

**Spacing:** All spacing follows Tailwind's default 4px base unit scale. Minimum interactive element size: 48px × 48px enforced via Tailwind `min-w` and `min-h` utilities.

### Environment Variable Contract

**Frontend (.env.local):** `VITE_API_BASE_URL=http://localhost:8000`

**Frontend (.env.production):** `VITE_API_BASE_URL=https://[railway-deployment-url]`

**Backend:**

| Variable | Value |
|---|---|
| `ALLOWED_ORIGIN_LOCAL` | http://localhost:5173 |
| `ALLOWED_ORIGIN_PRODUCTION` | https://[vercel-deployment-url] |
| `ENVIRONMENT` | development or production |

## Governance

### Amendment Procedure

This constitution was ratified at project inception. It governs all code, all decisions, and all contributors for the lifetime of TheraTrac. Amendments require explicit documentation in the repository with rationale. No phase, no component, and no pull request may invert the priority hierarchy defined in Principle III.

### Versioning Policy

- **MAJOR**: Backward incompatible governance/principle removals or redefinitions.
- **MINOR**: New principle/section added or materially expanded guidance.
- **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements.

### Compliance Review

All PRs and reviews MUST verify constitution compliance. The Constitution Check gate in `plan-template.md` must pass before Phase 0 research begins and must be re-checked after Phase 1 design. Complexity must be justified in the Complexity Tracking table when violations exist.

### Phase Governance

All development proceeds through the twelve phases defined in the TheraTrac Build Roadmap. Amendment 002 inserted Phase 1.5 Health Settings; Amendment 004 reordered the roadmap so UI follows all functionality phases (owner direction: functionality first, UI last); the roadmap in README.md is authoritative. Each phase is executed using the Speckit cycle: Specify, Plan, Analyze, Clarify, Implement. No phase may begin implementation until all prior phases have passed their exit criteria. No feature may be implemented outside its designated phase without a constitution amendment.

**Version**: 2.3.0 | **Ratified**: 2026-07-13 | **Last Amended**: 2027-01-01 (Amendment 004)
