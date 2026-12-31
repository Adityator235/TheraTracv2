# Implementation Plan: Foundation — Project Skeleton

**Branch**: `phase/foundation` | **Date**: 2026-07-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-foundation-scaffold/spec.md`

## Summary

This phase creates the structural scaffold for the entire TheraTrac application. It initializes a Vite + React + TypeScript project with strict TypeScript mode, establishes the complete folder architecture from the constitution, defines all data types and constants, configures the Tailwind design token system, and produces a dev server that renders the TheraTrac wordmark. No routing, no feature components, no backend — pure scaffolding.

## Technical Context

**Language/Version**: TypeScript (strict mode), targeting ES2020

**Primary Dependencies**: React 18, Vite 6, TypeScript 5.7

**Storage**: localStorage (browser-native), no external storage

**Testing**: Vitest (installed later, not in Foundation Phase)

**Target Platform**: Modern browsers (Chrome 120+, Firefox 125+, Safari 17+)

**Project Type**: Single-page web application (frontend only)

**Performance Goals**: Dev server starts within 10 seconds; production build completes under 30 seconds

**Constraints**: No `any` types permitted; no routing library installed; no feature-specific packages (MediaPipe, jsPDF excluded); all package versions pinned without caret or tilde

**Scale/Scope**: Single developer, single page at foundation stage, 27 numerical constants, 16 color tokens, 8 typography sizes

## Constitution Check

**GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.**

| Constitution Article | Requirement | Compliance |
|---|---|---|
| Art. 1 — Privacy & Local-First | Zero network transmission | PASS — No fetch/axios/WebSocket code; .env.local in .gitignore |
| Art. 2 — Patient-First Accessibility | 48px touch targets, 18px font, WCAG AAA contrast | PASS — globals.css sets 18px default; tokens include all contrast ratios |
| Art. 3 — Clinical Correctness Priority | Functional > Accessibility > Visual | PASS — No clinical logic implemented yet; scaffold is neutral |
| Art. 4 — Animation Governance | Framer Motion only; spring 300/30; no keyframes in components | PASS — Framer Motion installed; no component files created yet |
| Art. 5 — Backend Graceful Degradation | try-catch on all POST; localStorage fallback | PASS — No backend code; localStorage scaffolding created |
| Art. 7 Prohibition 5 — No `any` types | Strict TypeScript, no `any` | PASS — tsconfig.json configured with strict mode |
| Art. 7 Prohibition 5 — Exact version pinning | No caret, no tilde in package.json | PASS — All versions pinned exactly |
| Art. 3 — Folder Architecture | Every folder with .gitkeep | PASS — All 14+ folders created with .gitkeep |
| Art. 4 — Data Schema | Four interfaces in src/types/index.ts | PASS — All four interfaces defined |
| Art. 5 — Constants in constants.ts | All numerical constants centralized | PASS — 27 constants defined |
| Art. 6 — Design tokens in tailwind.config.ts | All colors and typography as named tokens | PASS — 16 colors, 8 typography sizes extended |
| Art. 10 — Environment variables | .env.local and .env.production created; in .gitignore | PASS |
| Art. 7 — App name | "TheraTrac" not "theratrack" | PASS — Wordmark uses "TheraTrac" |

**GATE RESULT**: All gates pass. No violations. Proceeding to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-foundation-scaffold/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (empty — no research needed)
├── data-model.md        # Phase 1 output (deferred — types are in spec/constitution)
├── quickstart.md        # Phase 1 output (validation guide)
├── contracts/           # Phase 1 output (deferred — no external contracts)
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
.
├── .env.local                           # Local env vars (in .gitignore)
├── .env.production                      # Production env vars (in .gitignore)
├── .gitignore                           # Updated to block env files, node_modules, etc.
├── index.html                           # Vite entry point
├── package.json                         # Dependencies with exact pinned versions
├── package-lock.json                    # Lockfile
├── tsconfig.json                        # TypeScript strict configuration
├── tsconfig.app.json                    # TypeScript app configuration
├── tsconfig.node.json                   # TypeScript node configuration
├── vite.config.ts                       # Vite configuration
├── tailwind.config.ts                   # Tailwind with design token extensions
├── postcss.config.js                    # PostCSS configuration
│
├── src/
│   ├── main.tsx                         # React root mount
│   ├── App.tsx                          # TheraTrac wordmark only (no routing)
│   ├── constitution/
│   │   └── constants.ts                 # 27 numerical constants from constitution
│   ├── components/
│   │   ├── ui/                          # .gitkeep (21st.dev — Phase 2)
│   │   ├── layout/                      # .gitkeep (Phase 2)
│   │   ├── tracking/                    # .gitkeep (Phase 3-4)
│   │   ├── dashboard/                   # .gitkeep (Phase 9)
│   │   ├── feedback/                    # .gitkeep (Phase 7)
│   │   └── shared/                      # .gitkeep (Phase 2)
│   ├── hooks/                           # .gitkeep (Phase 3-8)
│   ├── store/                           # .gitkeep (Phase 7)
│   ├── types/
│   │   └── index.ts                     # 4 TypeScript interfaces
│   ├── utils/
│   │   ├── geometry.ts                  # .gitkeep (Phase 4-5)
│   │   ├── storage.ts                   # .gitkeep (Phase 7)
│   │   ├── crypto.ts                    # .gitkeep (Phase 1)
│   │   └── export.ts                    # .gitkeep (Phase 9)
│   ├── styles/
│   │   └── globals.css                  # Tailwind directives + body defaults
│   └── pages/
│       ├── Home.tsx                      # .gitkeep (Phase 2)
│       ├── HandTherapy.tsx               # .gitkeep (Phase 4)
│       ├── FaceTherapy.tsx               # .gitkeep (Phase 5)
│       ├── Dashboard.tsx                 # .gitkeep (Phase 9)
│       └── Settings.tsx                  # .gitkeep (Phase 9)
│
├── backend/
│   ├── models/                           # .gitkeep (Phase 10)
│   └── routers/                          # .gitkeep (Phase 10)
│
└── .specify/
    └── memory/
        └── constitution.md               # Governing document (pre-existing)
```

**Structure Decision**: Single-project web application (Option 1 from template). The `backend/` folder is scaffolded with `.gitkeep` files only — no Python initialization. The `src/pages/` folder is scaffolded with `.gitkeep` files only — no routing library installed.

## Complexity Tracking

> No constitution violations — table empty.

## Phase 0: Outline & Research

**No research needed.** All technical decisions are dictated by the constitution:
- Framework: React + Vite + TypeScript (Article 3)
- Animation: Framer Motion (Article 4)
- Styling: Tailwind with design tokens (Article 6)
- Package versions: exact pinned, no caret/tilde (Article 7 Prohibition 5)
- Backend: Python 3.11 + FastAPI (Article 3, scaffolded only)

`research.md` will be created as an empty file (or a single-line placeholder).

## Phase 1: Design & Implementation Plan

### Step-by-Step Implementation Order

#### Step 1: Initialize Vite + React + TypeScript project

```bash
npm create vite@6 . -- --template react-ts
```

This creates: `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `package.json`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `.gitignore` (Vite default).

#### Step 2: Install exact-version dependencies

```bash
npm install framer-motion@11.11.17 tailwindcss@3.4.17 postcss@8.4.49 autoprefixer@10.4.20
```

**Version research**: These are the latest stable versions as of July 2026. All versions pinned without caret or tilde.

#### Step 3: Update `package.json` — remove caret/tilde from all versions

The Vite init may add carets. Manually edit `package.json` to remove `^` and `~` from every dependency and devDependency version string.

#### Step 4: Configure `tsconfig.json` — strict mode

Replace the root `tsconfig.json` with:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": false,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

#### Step 5: Create complete folder architecture with `.gitkeep` files

Create every directory and place a `.gitkeep` file in each. This is the constitution's Article 3 folder structure.

Directories to create (20 total):
1. `src/constitution/`
2. `src/components/ui/`
3. `src/components/layout/`
4. `src/components/tracking/`
5. `src/components/dashboard/`
6. `src/components/feedback/`
7. `src/components/shared/`
8. `src/hooks/`
9. `src/store/`
10. `src/types/`
11. `src/utils/`
12. `src/styles/`
13. `src/pages/`
14. `backend/models/`
15. `backend/routers/`
16. `specs/001-foundation-scaffold/checklists/` (already exists)

#### Step 6: Create `src/constitution/constants.ts` — all 27 constants

Read Article 5 of the constitution and define every constant as a `readonly const`. The 27 constants are:

**Hand Tracking (6):**
- `HAND_LANDMARK_COUNT = 21`
- `HAND_CONFIDENCE_THRESHOLD = 0.7`
- `HAND_STATE_OPEN_THRESHOLD = 0.35`
- `HAND_STATE_CLOSED_THRESHOLD = 0.15`
- `HAND_PINCH_THRESHOLD = 0.05`
- `BILATERAL_SYMMETRY_WEIGHT = 1.0`

**Face Tracking (8):**
- `FACE_LANDMARK_COUNT = 468`
- `FACE_CONFIDENCE_THRESHOLD = 0.7`
- `MOUTH_CORNER_LEFT_INDEX = 287`
- `MOUTH_CORNER_RIGHT_INDEX = 57`
- `NOSE_BRIDGE_TOP_INDEX = 6`
- `NOSE_BRIDGE_BOTTOM_INDEX = 197`
- `SYMMETRY_SCORE_FLOOR = 0`
- `SYMMETRY_SCORE_CEILING = 100`

**Calibration (3):**
- `CALIBRATION_DURATION_MS = 10000`
- `CALIBRATION_SAMPLE_RATE_MS = 100`
- `CALIBRATION_THRESHOLD_PERCENTAGE = 0.75`

**Fatigue Detection (3):**
- `FATIGUE_BASELINE_REP_COUNT = 5`
- `FATIGUE_TIME_THRESHOLD_MULTIPLIER = 1.5`
- `FATIGUE_RANGE_DEGRADATION_THRESHOLD = 0.30`

**Accessibility (4):**
- `MINIMUM_TOUCH_TARGET_PX = 48`
- `MINIMUM_FONT_SIZE_PX = 18`
- `WCAG_AAA_CONTRAST_NORMAL = 7.0`
- `WCAG_AAA_CONTRAST_LARGE = 4.5`

**Animation (3):**
- `ANIMATION_SPRING_STIFFNESS = 300`
- `ANIMATION_SPRING_DAMPING = 30`
- `TARGET_FRAME_RATE = 60`

#### Step 7: Create `src/types/index.ts` — four TypeScript interfaces

Define all four interfaces from Article 4:
- `TheraTracSession` (11 fields)
- `TheraTracCalibration` (4 fields)
- `TheraTracPreferences` (5 fields)
- `SessionPayload` (4 fields)

#### Step 8: Configure `tailwind.config.ts` — design token system

Extend the default Tailwind theme with all tokens from Article 6:
- 16 color tokens (background, brand, text, state, border)
- 8 typography sizes (text.xs through text.4xl)
- Spacing: 4px base unit

Do NOT replace the default theme — extend it.

#### Step 9: Create `src/styles/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-background-primary text-text-primary;
    font-size: 18px;
  }
}
```

#### Step 10: Update `src/App.tsx` — TheraTrac wordmark

```tsx
function App() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background-primary text-text-primary">
      <h1 className="text-4xl font-bold">TheraTrac</h1>
    </div>
  );
}

export default App;
```

No imports beyond React. No routing. No navigation. Just the wordmark.

#### Step 11: Update `index.html`

Ensure `index.html` has the correct title "TheraTrac" and references `src/main.tsx`.

#### Step 12: Create `.env.local` and `.env.production`

```
# .env.local
VITE_API_BASE_URL=http://localhost:8000

# .env.production
VITE_API_BASE_URL=https://[vercel-deployment-url]
```

#### Step 13: Update `.gitignore`

Add these patterns if not already present:
```
node_modules/
.env.local
.env.production
dist/
__pycache__/
*.pyc
.venv/
*.pyc
```

#### Step 14: Create `postcss.config.js`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

#### Step 15: Create `src/main.tsx`

Ensure it renders `<App />` into the root div with proper React StrictMode.

#### Step 16: Install dependencies and verify

```bash
npm install
npm run dev
```

Verify:
- Dev server starts on port 5173 within 10 seconds
- Browser shows dark screen with centered "TheraTrac" wordmark
- Zero TypeScript errors
- Zero console errors

## Phase 1: Design Artifacts (Deferred)

### data-model.md

**Deferred.** The data model is defined in the constitution (Article 4) and will be implemented in `src/types/index.ts` during this phase. No additional data modeling is needed.

### contracts/

**Deferred.** No external API contracts exist at this phase. The SessionPayload contract is defined in the constitution and implemented in `src/types/index.ts`.

### quickstart.md

**Created below** as the validation guide.

## Quickstart Validation Guide

### Prerequisites
- Node.js 18+ installed
- npm available in PATH

### Setup
```bash
npm install
```

### Validation Steps

1. **Start dev server:**
   ```bash
   npm run dev
   ```
   Expected: Server starts on `http://localhost:5173` within 10 seconds.

2. **Visual verification:**
   Open `http://localhost:5173` in a browser.
   Expected: Dark background (#0A0F1E) with centered "TheraTrac" text in off-white (#F9FAFB), minimum 18px font size.

3. **TypeScript verification:**
   ```bash
   npm run build
   ```
   Expected: Build completes with zero errors. Output in `dist/` directory.

4. **Constants verification:**
   ```bash
   grep -c "readonly const" src/constitution/constants.ts
   ```
   Expected: Output is `27`.

5. **Types verification:**
   ```bash
   grep -c "^interface" src/types/index.ts
   ```
   Expected: Output is `4`.

6. **Folder structure verification:**
   ```bash
   find src backend -type d | wc -l
   ```
   Expected: At least 15 directories (including src/ and backend/ roots).

7. **Git tracking verification:**
   ```bash
   git status --porcelain
   ```
   Expected: All scaffolded files are tracked; no untracked `.gitkeep` files.

8. **Environment file verification:**
   ```bash
   grep -c "env.local\|env.production" .gitignore
   ```
   Expected: At least 2 matches.

## Completion Checklist

- [ ] `npm create vite` initializes the project
- [ ] `package.json` has exact pinned versions (no caret, no tilde)
- [ ] `tsconfig.json` has all strict mode flags
- [ ] All 20 directories created with `.gitkeep` files
- [ ] `src/constitution/constants.ts` has all 27 constants
- [ ] `src/types/index.ts` has all 4 interfaces
- [ ] `tailwind.config.ts` extends theme with 16 colors and 8 typography sizes
- [ ] `src/styles/globals.css` has Tailwind directives + body defaults
- [ ] `.env.local` and `.env.production` created
- [ ] `.gitignore` updated
- [ ] `src/App.tsx` renders TheraTrac wordmark
- [ ] `npm run dev` renders correctly with zero errors
- [ ] `npm run build` succeeds with zero errors
