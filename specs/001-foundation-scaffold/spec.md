# Feature Specification: Foundation — Project Skeleton

**Feature Branch**: `phase/foundation`

**Created**: 2026-07-13

**Status**: Draft

**Input**: User description: "Foundation Phase — Project Skeleton. This is not a user-facing feature. It is the structural scaffold for the entire TheraTrac application."

## User Scenarios & Testing *(mandatory)*

This feature serves the **developer** as the primary user. There are no end-user-facing journeys — the entire purpose is to produce a working project skeleton that other features can be built on.

### User Story 1 — Developer Can Start the Dev Server and See the TheraTrac Wordmark (Priority: P1)

The developer runs `npm run dev` and sees a dark screen with the TheraTrac wordmark centered in Text Primary color on a Background Primary background. No routing, no navigation, no functional components. This is the single most important acceptance — if this does not work, nothing else can proceed.

**Why this priority**: This is the gate that proves the entire foundation is sound. If the dev server does not render, no subsequent phase can begin.

**Independent Test**: Run `npm run dev`, open the dev server URL in a browser, verify the page shows a dark background with "TheraTrac" centered in the correct color.

**Acceptance Scenarios**:

1. **Given** the project is initialized with Vite, React, and TypeScript, **When** the developer runs `npm run dev`, **Then** the dev server starts on port 5173 without errors.
2. **Given** the dev server is running, **When** the developer opens the app in a browser, **Then** the page displays a dark background (#0A0F1E) with "TheraTrac" centered in off-white (#F9FAFB).
3. **Given** the app is rendered, **When** the developer checks the browser console, **Then** there are zero console errors and zero TypeScript compilation errors.

---

### User Story 2 — Developer Can Locate Every Required Folder and File (Priority: P2)

The developer opens the project and finds every folder and file described in the constitution's folder architecture. Every empty folder contains a `.gitkeep` file so git tracks it. The constitution constants file and type definitions file exist at their specified paths.

**Why this priority**: Without a known file structure, subsequent developers cannot reliably place new files. This is the map for everything that follows.

**Independent Test**: Verify every directory listed in the constitution Article 3 exists and contains a `.gitkeep`. Verify `src/constitution/constants.ts` and `src/types/index.ts` exist.

**Acceptance Scenarios**:

1. **Given** the project is scaffolded, **When** the developer lists the `src/` tree, **Then** every folder from the constitution's folder architecture is present.
2. **Given** the project is scaffolded, **When** the developer checks git status, **Then** no scaffolded folder is untracked (all contain `.gitkeep`).

---

### User Story 3 — Developer Can Add a New Page Without Breaking the Build (Priority: P3)

The developer creates a new page component, imports it into `App.tsx`, and the project builds without TypeScript errors. This validates that routing infrastructure, type definitions, and the build pipeline are all wired correctly.

**Why this priority**: Confirms the scaffolding is not just decorative — it is a functional starting point for building pages.

**Independent Test**: Create a minimal page component, add a route to `App.tsx`, verify `npm run build` succeeds with zero errors.

**Acceptance Scenarios**:

1. **Given** the foundation scaffold is in place, **When** the developer adds a new page component and a route, **Then** `npm run build` completes with zero TypeScript errors.

---

### Edge Cases

- What happens if `node_modules` is deleted and `npm install` is re-run? All packages must reinstall to their exact pinned versions.
- What happens if `.env.local` is missing? The app must still compile and render the wordmark (environment variables are optional for the skeleton).
- What happens on a fresh clone? The `.gitkeep` files ensure folder structure is present; `npm install` pulls all dependencies.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The project MUST initialize as a Vite + React + TypeScript application with strict TypeScript mode enabled.
- **FR-002**: The project MUST contain the complete folder architecture defined in the constitution (Article 3), with every folder containing a `.gitkeep` file.
- **FR-003**: `src/constitution/constants.ts` MUST contain every numerical constant defined in the constitution (Article 5), including hand tracking thresholds, face tracking landmarks, calibration values, accessibility minimums, and animation parameters.
- **FR-004**: `src/types/index.ts` MUST define all four TypeScript interfaces from the constitution: `TheraTracSession`, `TheraTracCalibration`, `TheraTracPreferences`, and `SessionPayload`.
- **FR-005**: `tailwind.config.ts` MUST extend the default Tailwind theme with all design tokens from the constitution (Article 6): every color token, every typography size, and spacing based on a 4px base unit.
- **FR-006**: `src/styles/globals.css` MUST include Tailwind base, components, and utilities directives, plus default body styles: background `#0A0F1E`, font size `18px`, text color `#F9FAFB`.
- **FR-007**: `.env.local` MUST contain `VITE_API_BASE_URL=http://localhost:8000`. `.env.production` MUST contain `VITE_API_BASE_URL=https://[vercel-deployment-url]`. Both files MUST be listed in `.gitignore`.
- **FR-008**: `src/App.tsx` MUST render only a centered "TheraTrac" wordmark in Text Primary color on Background Primary background. No routing, no navigation, no functional components.
- **FR-009**: The following packages MUST be installed with exact pinned versions: `framer-motion`, `tailwindcss`, `autoprefixer`, `postcss`. MediaPipe, jsPDF, and other feature-specific packages are excluded.
- **FR-010**: `.gitignore` MUST cover: `node_modules`, `.env.local`, `.env.production`, `dist`, `__pycache__`, `*.pyc`, `.venv`.

### Key Entities

- **TheraTracSession**: Core data entity representing a therapy session. Contains id, anonymousToken, exerciseType, timestamps, repetition count, scores, and metadata. Defined in `src/types/index.ts`.
- **TheraTracCalibration**: Calibration record entity. Contains exercise type, measurement timestamp, maximum range, and handedness. Defined in `src/types/index.ts`.
- **TheraTracPreferences**: User preference entity. Contains high contrast mode, audio settings, and announcement configuration. Defined in `src/types/index.ts`.
- **SessionPayload**: The only data structure permitted to cross the network boundary to the backend. Contains anonymousToken, exerciseType, repetitionCount, and precisionScore. Defined in `src/types/index.ts`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `npm run dev` starts the dev server on port 5173 within 10 seconds of execution.
- **SC-002**: The app renders the TheraTrac wordmark with zero TypeScript compilation errors and zero browser console errors.
- **SC-003**: `npm run build` produces a production build in the `dist/` directory with zero errors.
- **SC-004**: All 14 folders from the constitution's folder architecture exist and are tracked by git (verified via `.gitkeep` files).
- **SC-005**: All 27 numerical constants from the constitution are present in `src/constitution/constants.ts` with correct values.
- **SC-006**: All four TypeScript interfaces are present in `src/types/index.ts` with all required fields.
- **SC-007**: All design tokens (16 colors, 8 typography sizes) are defined in `tailwind.config.ts` and accessible via Tailwind utility classes.
- **SC-008**: `.gitignore` blocks all required patterns (node_modules, env files, dist, __pycache__, pyc files, .venv).

## Assumptions

- The developer has Node.js 18+ and npm installed on their machine.
- The developer has git initialized in the project root (README.md and CLAUDE.md were already committed).
- The constitution at `.specify/memory/constitution.md` is the source of truth for all constants, types, folder structure, and design tokens.
- Python backend setup is out of scope for this phase — only the frontend scaffold is built.
- Exact package versions will be the latest stable versions at the time of installation, pinned in `package.json`.
- The project uses TypeScript strict mode with `noImplicitAny: true` and `strict: true` in `tsconfig.json`.
