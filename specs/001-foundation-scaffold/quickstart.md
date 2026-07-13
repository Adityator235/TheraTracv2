# Quickstart Validation Guide — Foundation Phase

## Prerequisites

- Node.js 18+ installed
- npm available in PATH
- Git initialized in project root

## Setup

```bash
npm install
```

## Validation Steps

### 1. Dev Server Starts Correctly

```bash
npm run dev
```

**Expected**: Server starts on `http://localhost:5173` within 10 seconds. No TypeScript compilation errors in the terminal output.

### 2. Visual Rendering

Open `http://localhost:5173` in a browser.

**Expected**:
- Background color is #0A0F1E (near-black with blue undertone)
- "TheraTrac" wordmark is centered on the page
- Text color is #F9FAFB (off-white)
- Font size is at least 18px
- No console errors in browser DevTools

### 3. TypeScript Build

```bash
npm run build
```

**Expected**: Build completes with zero errors. Output directory `dist/` is created with production assets.

### 4. Constants Count

```bash
grep -c "readonly const" src/constitution/constants.ts
```

**Expected**: `27` (6 hand + 8 face + 3 calibration + 3 fatigue + 4 accessibility + 3 animation)

### 5. Type Definitions Count

```bash
grep -c "^interface" src/types/index.ts
```

**Expected**: `4` (TheraTracSession, TheraTracCalibration, TheraTracPreferences, SessionPayload)

### 6. Folder Structure

```bash
find src backend -type d | wc -l
```

**Expected**: At least 15 directories (including src/ and backend/ roots). All directories contain `.gitkeep` files.

### 7. Git Tracking

```bash
git status --porcelain
```

**Expected**: All scaffolded files are tracked. No untracked `.gitkeep` files.

### 8. Environment Files in .gitignore

```bash
grep -c "env.local\|env.production" .gitignore
```

**Expected**: At least 2 matches.

### 9. Package Version Pinning

```bash
grep -E '"[^"]+":\s*["\^~]' package.json
```

**Expected**: No output. All versions must be exact — no caret (`^`) or tilde (`~`).

### 10. TypeScript Strict Mode

```bash
grep -c '"strict": true' tsconfig.json
```

**Expected**: At least 1 match. Verify all strict flags are present: `strict`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`.

## Pass Criteria

All 10 steps must produce the expected output. Any failure indicates the foundation scaffold is incomplete.
