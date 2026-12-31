# Tasks: Foundation — Project Skeleton

**Feature**: Foundation — Project Skeleton
**Branch**: `phase/foundation`
**Spec**: [spec.md](./spec.md)
**Plan**: [plan.md](./plan.md)
**Created**: 2026-07-13

## Dependency Graph

```
T001 (Vite init)
   └─ T002 (.gitignore update)
         └─ T003 (package install)
               ├─ T004 (tsconfig strict mode)
               ├─ T005 [P] (folder architecture)
               ├─ T006 [P] (constants.ts)
               └─ T007 [P] (types/index.ts)
                     ├─ T008 (tailwind.config.ts)
                     ├─ T009 [P] (globals.css)
                     ├─ T010 [P] (App.tsx)
                     ├─ T011 [P] (index.html)
                     └─ T012 [P] (main.tsx)
                           ├─ T013 (.env.local)
                           └─ T014 (.env.production)
                                 └─ T015 (exit criteria validation)
```

**Parallel opportunities**: T005, T006, T007, T009, T010, T011, T012 can execute in any order relative to each other (different files, no cross-dependencies).

## Phase 1: Setup

- [X] T001 Run `npm create vite@6 . -- --template react-ts` in the project root to initialize a Vite + React + TypeScript project. This creates: `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `package.json`, `package-lock.json`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `.gitignore`.

## Phase 2: Foundational

- [X] T002 Update `.gitignore` to include: `node_modules/`, `.env.local`, `.env.production`, `dist/`, `__pycache__/`, `*.pyc`, `.venv/`. Verify by running `grep -cE "node_modules|env.local|env.production|dist/|__pycache__|\.pyc|\.venv" .gitignore` — expected output: at least 7 matches.

- [X] T003 Install exact-version dependencies: `npm install framer-motion@11.11.17 tailwindcss@3.4.17 postcss@8.4.49 autoprefixer@10.4.20`. After installation, edit `package.json` to remove all `^` and `~` prefixes from every dependency and devDependency version string. On Windows, use a Node.js one-liner instead of `sed`: `node -e "const fs=require('fs'); const p=JSON.parse(fs.readFileSync('package.json','utf8')); Object.keys(p.dependencies).forEach(k=>p.dependencies[k]=p.dependencies[k].replace(/[\^~]/g,'')); Object.keys(p.devDependencies).forEach(k=>p.devDependencies[k]=p.devDependencies[k].replace(/[\^~]/g,'')); fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n'));"` Verify by running the same command — expected output: empty (no matches).

- [X] T004 Replace the root `tsconfig.json` with strict TypeScript configuration containing: `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: false`, `forceConsistentCasingInFileNames: true`, `target: "ES2020"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `isolatedModules: true`, `moduleDetection: "force"`, `skipLibCheck: true`, `allowImportingTsExtensions: true`, `noEmit: true`. Verify by running `grep -cE '"strict": true|"noImplicitAny": true|"strictNullChecks": true|"noUnusedLocals": true|"noUnusedParameters": true' tsconfig.json` — expected output: 5 matches.

## Phase 3: User Story 1 — Developer Can Start the Dev Server and See the TheraTrac Wordmark (P1)

**Story Goal**: The developer runs `npm run dev` and sees a dark screen with the TheraTrac wordmark centered in Text Primary color on a Background Primary background.

**Independent Test**: Run `npm run dev`, open the dev server URL in a browser, verify the page shows a dark background (#0A0F1E) with "TheraTrac" centered in off-white (#F9FAFB).

- [X] T005 [P] Create the complete folder architecture from the constitution (Article 3) with `.gitkeep` files in every directory. Create these 17 directories and place an empty `.gitkeep` file in each:
    - `src/`
    - `src/constitution/`
    - `src/components/`
    - `src/components/ui/`
    - `src/components/layout/`
    - `src/components/tracking/`
    - `src/components/dashboard/`
    - `src/components/feedback/`
    - `src/components/shared/`
    - `src/hooks/`
    - `src/store/`
    - `src/types/`
    - `src/utils/`
    - `src/styles/`
    - `src/pages/`
    - `backend/`
    - `backend/models/`
    - `backend/routers/`
  Verify by running `find src backend -type d | wc -l` — expected output: 17.

- [X] T006 [P] Create `src/constitution/constants.ts` with all 27 numerical constants from the constitution (Article 5), each declared as a `readonly const` with a JSDoc comment. Grouped by category:
    - **Hand Tracking (6)**: `HAND_LANDMARK_COUNT = 21`, `HAND_CONFIDENCE_THRESHOLD = 0.7`, `HAND_STATE_OPEN_THRESHOLD = 0.35`, `HAND_STATE_CLOSED_THRESHOLD = 0.15`, `HAND_PINCH_THRESHOLD = 0.05`, `BILATERAL_SYMMETRY_WEIGHT = 1.0`
    - **Face Tracking (8)**: `FACE_LANDMARK_COUNT = 468`, `FACE_CONFIDENCE_THRESHOLD = 0.7`, `MOUTH_CORNER_LEFT_INDEX = 287`, `MOUTH_CORNER_RIGHT_INDEX = 57`, `NOSE_BRIDGE_TOP_INDEX = 6`, `NOSE_BRIDGE_BOTTOM_INDEX = 197`, `SYMMETRY_SCORE_FLOOR = 0`, `SYMMETRY_SCORE_CEILING = 100`
    - **Calibration (3)**: `CALIBRATION_DURATION_MS = 10000`, `CALIBRATION_SAMPLE_RATE_MS = 100`, `CALIBRATION_THRESHOLD_PERCENTAGE = 0.75`
    - **Fatigue Detection (3)**: `FATIGUE_BASELINE_REP_COUNT = 5`, `FATIGUE_TIME_THRESHOLD_MULTIPLIER = 1.5`, `FATIGUE_RANGE_DEGRADATION_THRESHOLD = 0.30`
    - **Accessibility (4)**: `MINIMUM_TOUCH_TARGET_PX = 48`, `MINIMUM_FONT_SIZE_PX = 18`, `WCAG_AAA_CONTRAST_NORMAL = 7.0`, `WCAG_AAA_CONTRAST_LARGE = 4.5`
    - **Animation (3)**: `ANIMATION_SPRING_STIFFNESS = 300`, `ANIMATION_SPRING_DAMPING = 30`, `TARGET_FRAME_RATE = 60`
  Verify by running `grep -c "readonly const" src/constitution/constants.ts` — expected output: 27.

- [X] T007 [P] Create `src/types/index.ts` with all four TypeScript interfaces from the constitution (Article 4), each with JSDoc description:
    - `TheraTracSession`: `id: string`, `anonymousToken: string`, `exerciseType: 'hand_open_close' | 'hand_pinch' | 'face_symmetry' | 'bilateral_comparison'`, `startTimestamp: number`, `endTimestamp: number`, `repetitionCount: number`, `precisionScore: number`, `symmetryScore: number | null`, `calibrationBaseline: number`, `fatigueTriggered: boolean`, `repTimestamps: number[]`
    - `TheraTracCalibration`: `exerciseType: string`, `measuredAt: number`, `maximumRange: number`, `handedness: 'left' | 'right' | 'bilateral' | null`
    - `TheraTracPreferences`: `highContrastMode: boolean`, `audioEnabled: boolean`, `audioVolume: number`, `spokenAnnouncementsEnabled: boolean`, `repAnnouncementInterval: number`
    - `SessionPayload`: `anonymousToken: string`, `exerciseType: string`, `repetitionCount: number`, `precisionScore: number`
  Verify by running `grep -c "^export interface" src/types/index.ts` — expected output: 4.

- [X] T008 Configure `tailwind.config.ts` to extend the default Tailwind theme with all design tokens from the constitution (Article 6). Do NOT replace the default theme — extend it.
    - **Colors** (16 tokens): `background.primary: #0A0F1E`, `background.surface: #111827`, `background.elevated: #1F2937`, `brand.primary: #2563EB`, `brand.primary.hover: #1D4ED8`, `brand.accent: #10B981`, `brand.accent.hover: #059669`, `text.primary: #F9FAFB`, `text.secondary: #9CA3AF`, `text.disabled: #4B5563`, `state.success: #10B981`, `state.warning: #F59E0B`, `state.error: #EF4444`, `state.info: #3B82F6`, `border.default: #1F2937`, `border.subtle: #374151`
    - **Typography** (8 sizes): `text.xs: 14px`, `text.sm: 16px`, `text.base: 18px`, `text.lg: 20px`, `text.xl: 24px`, `text.2xl: 30px`, `text.3xl: 36px`, `text.4xl: 48px`
    - **Spacing**: 4px base unit (use Tailwind default)
  Verify by running `grep -c "background.primary\|brand.primary\|text.primary\|state.success\|border.default" tailwind.config.ts` — expected output: at least 5 matches.

- [X] T009 [P] Create `src/styles/globals.css` with Tailwind directives (`@tailwind base; @tailwind components; @tailwind utilities;`) and a `@layer base` block that sets body defaults: `@apply bg-background-primary text-text-primary;`, `font-size: 18px;`. Delete the default `src/index.css` file created by Vite. Ensure `main.tsx` imports `./styles/globals.css` instead of `./index.css`.

- [X] T010 [P] Create `src/App.tsx` that renders ONLY the TheraTrac wordmark. No router, no navigation, no additional imports beyond what is strictly necessary to render a single `<h1>` element. The wordmark must be centered on the page using Tailwind utility classes: `flex items-center justify-center min-h-screen bg-background-primary text-text-primary`. Font size: `text-4xl`. Font weight: `font-bold`. Text content: exactly "TheraTrac" (capital T, capital T, no K at the end).

- [X] T011 [P] Update `index.html` to set the document title to "TheraTrac" and ensure the `<script>` tag references `src/main.tsx` as the entry point.

- [X] T012 [P] Create/verify `src/main.tsx` renders `<App />` into the root `<div id="root">` element, wrapped in React's `<StrictMode>`. Import App from `./App`.

- [X] T013 Create `.env.local` with the content `VITE_API_BASE_URL=http://localhost:8000`. This file must already be covered by `.gitignore` (from T002).

- [X] T014 Create `.env.production` with the content `VITE_API_BASE_URL=https://[vercel-deployment-url]`. This file must already be covered by `.gitignore` (from T002).

## Phase 4: Polish & Exit Criteria

- [X] T015 Run `npm run dev` and confirm:
    - Dev server starts on port 5173 within 10 seconds
    - Open `http://localhost:5173` in a browser
    - Page displays a dark background (#0A0F1E) with centered "TheraTrac" wordmark in off-white (#F9FAFB)
    - Font size is at least 18px
    - Zero TypeScript compilation errors in the terminal
    - Zero console errors in the browser DevTools
    - Run `npm run build` and confirm it completes with zero errors

## Implementation Strategy

**MVP Scope**: T001 through T012 produce a working dev server with the wordmark. T013-T014 add environment files. T015 validates everything.

**Parallel Execution**: T005, T006, T007, T009, T010, T011, T012 can all execute in any order since they touch different files with no cross-dependencies.

**Sequential Dependencies**: T002 must complete before T013 and T014 (gitignore before env files). T003 must complete before T008-T012 (dependencies installed before code that uses them). T008-T012 must complete before T015 (all scaffold files must exist before dev server validation).

## Task Summary

| Phase | Tasks | Count |
|---|---|---|
| Phase 1: Setup | T001 | 1 |
| Phase 2: Foundational | T002, T003, T004 | 3 |
| Phase 3: US1 — Wordmark | T005-T014 | 10 |
| Phase 4: Exit Criteria | T015 | 1 |
| **Total** | | **15** |
