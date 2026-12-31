# CLAUDE.md — TheraTrac Governing Instructions

## What This Project Is
TheraTrac is a local-first, privacy-absolute stroke rehabilitation assistant. It uses on-device WebGL-accelerated computer vision to mathematically verify hand therapy repetitions and facial symmetry exercises. Zero biometric data ever leaves the browser.

## Constitution Location
The full governing constitution is at .specify/memory/constitution.md. Read it completely before generating any code. Every architectural decision must comply with it.

## Absolute Rules You Must Never Violate
1. Never use the word "theratrack" — the app name is TheraTrac (capital T, capital T, no K at the end)
2. Never transmit camera frames, pixel buffers, or raw landmark coordinates over any network
3. Never generate any registration form, login form, email input, or password field
4. Never use TypeScript any type — strict mode is enforced always
5. Never put magic numbers in component files — all constants live in src/constitution/constants.ts only
6. Never put color values, font sizes, or spacing values directly in components — all design tokens live in tailwind.config.ts only
7. Never install a package without pinning it to an exact version
8. Never push directly to main branch

## Tech Stack — No Substitutions Permitted
- Framework: React with Vite and TypeScript strict mode
- Styling: Tailwind CSS with design tokens only
- Animation: Framer Motion exclusively, no raw CSS transitions
- Vision: MediaPipe Tasks-Vision via WebGL
- Components: 21st.dev registry components
- PDF Export: jsPDF client side only
- Backend: Python 3.11, FastAPI, Pydantic v2, Uvicorn
- Frontend port: 5173
- Backend port: 8000

## Folder Structure — Files Go Exactly Here
src/constitution/ — constants only
src/components/ui/ — 21st.dev sourced components
src/components/layout/ — bento cards, page shells, grids
src/components/tracking/ — camera, landmark overlay, rep counter
src/components/dashboard/ — progress charts, history views
src/components/feedback/ — audio, overlays, prompts
src/components/shared/ — buttons, badges, typography
src/hooks/ — all custom React hooks
src/store/ — global session state
src/types/ — all TypeScript interfaces
src/utils/ — geometry, storage, crypto, export utilities
src/styles/ — globals.css only
src/pages/ — Home, HandTherapy, FaceTherapy, Dashboard, Settings
backend/models/ — Pydantic schemas
backend/routers/ — FastAPI route handlers

## Data Schema — Never Modify These Shapes
TheraTracSession: id, anonymousToken, exerciseType, startTimestamp, endTimestamp, repetitionCount, precisionScore, symmetryScore, calibrationBaseline, fatigueTriggered, repTimestamps, pairId?, handedness?, faceMovement?
TheraTracCalibration: exerciseType, measuredAt, maximumRange, handedness, faceMovement?
TheraTracPreferences: highContrastMode, audioEnabled, audioVolume, spokenAnnouncementsEnabled, repAnnouncementInterval
TheraTracHealthSettings: ageBand?, affectedSide?, handStiffnessOrPain?, recentHandOrFaceSurgery?, seizuresOrLightSensitivity?, tremor?
SessionPayload (the ONLY thing sent to backend): anonymousToken, exerciseType, repetitionCount, precisionScore

Note: pairId?, handedness?, faceMovement?, TheraTracHealthSettings, and the theratrac_health key come from Amendment 001 (.specify/memory/amendments/001-health-settings-and-schema.md) — RATIFIED 2026-12-31 (PR #1); constitution v2.0.0. faceMovement applies only when exerciseType is 'face_symmetry'; absent means 'smile'. affectedSide absent means unsure. Health settings never leave the device.

## localStorage Keys
theratrac_token, theratrac_sessions, theratrac_calibration, theratrac_preferences, theratrac_health (Amendment 001)

## Mathematical Constants — Use These Exactly
MOUTH_CORNER_LEFT_INDEX = 287
MOUTH_CORNER_RIGHT_INDEX = 57
NOSE_BRIDGE_TOP_INDEX = 6
NOSE_BRIDGE_BOTTOM_INDEX = 197
HAND_CONFIDENCE_THRESHOLD = 0.7
FACE_CONFIDENCE_THRESHOLD = 0.7
CALIBRATION_DURATION_MS = 10000
MINIMUM_TOUCH_TARGET_PX = 48
MINIMUM_FONT_SIZE_PX = 18
ANIMATION_SPRING_STIFFNESS = 300
ANIMATION_SPRING_DAMPING = 30

## Symmetry Formula
Nose Bridge Constant = EuclideanDistance(Landmark[6], Landmark[197]) computed every frame
Symmetry Score = 100 × (1 − (|Y[287] − Y[57]| ÷ Nose Bridge Constant)) clamped to 0-100

## Color Tokens — Use Token Names Not Hex Values In Components
Background Primary: #0A0F1E
Background Surface: #111827
Background Elevated: #1F2937
Brand Primary: #2563EB
Brand Accent: #10B981
Text Primary: #F9FAFB
Text Secondary: #9CA3AF
State Success: #10B981
State Warning: #F59E0B
State Error: #EF4444

## Accessibility Laws — These Are Patient Safety Standards
- 48px minimum touch target on every interactive element
- 18px minimum font size everywhere
- WCAG 2.1 AAA contrast ratios enforced
- All dynamic content announced via ARIA live regions
- Full keyboard navigation required
- prefers-reduced-motion media query must be respected
