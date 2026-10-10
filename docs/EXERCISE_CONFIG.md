# Exercise Configuration Guide

How exercises are defined in TheraTrac and how to add a new one.

## Current State

All exercise logic lives in `src/pages/TherapyPage.jsx`. There is one exercise: **hand open/close**. Everything is hardcoded — no exercise config file exists yet.

## What Makes Up an Exercise

Every exercise is defined by these pieces:

### 1. Model (`model`)

Which MediaPipe model to load and run.

```
Model       Import path                      Landmarks
─────────   ───────────────────────────────  ────────────────
Hand        HandLandmarker                   21 points (wrist + 4 fingers)
Face        FaceLandmarker                   468 points (face mesh)
Pose        PoseLandmarker                   33 points (full body)
```

**File to change:** `TherapyPage.jsx` lines 72-84 — the `loadModels()` function.

### 2. Skeleton Definition (`skeleton`)

Pairs of landmark indices that define which lines to draw on the canvas.

```js
// Hand example — 23 connections
const HAND_SKELETON = [
  [0, 1], [1, 2], [2, 3], [3, 4],  // thumb
  [0, 5], [5, 6], [6, 7], [7, 8],  // index
  [0, 9], [9, 10], [10, 11], [11, 12], // middle
  [0, 13], [13, 14], [14, 15], [15, 16], // ring
  [0, 17], [17, 18], [18, 19], [19, 20], // pinky
  [5, 9], [9, 13], [13, 17],        // palm connections
];
```

Each pair `[a, b]` draws a line from landmark `a` to landmark `b`.

### 3. Measurement (`measure`)

A function that takes landmark coordinates and returns a single number. The current exercise measures **average distance from wrist to fingertips**:

```js
// Current hand measurement
const fingertips = [8, 12, 16, 20];
const wrist = landmarks[0];
let avg = 0;
for (const i of fingertips) {
  const dx = landmarks[i].x - wrist.x;
  const dy = landmarks[i].y - wrist.y;
  avg += Math.sqrt(dx * dx + dy * dy);
}
avg /= fingertips.length;
// Result: a number ~0.05-0.15 (normalized coordinates)
```

For a new exercise, you'd change which landmarks are used and how they're combined. Examples:

| Exercise idea | Measurement |
|---|---|
| Face — mouth stretch | Distance between left and right mouth corner (landmarks 61 and 291) |
| Face — eye squeeze | Average Y-distance between eyebrow tops and bottoms (several landmark pairs) |
| Pose — squat depth | Angle between hip, knee, and ankle landmarks |
| Hand — finger tap | Distance from fingertip to thumb tip for each finger |

### 4. Calibration (`calibrate`)

How the exercise learns each user's range of motion. Current approach:

1. **Collect phase** — after hand is detected, record the measurement value every frame for 5 seconds
2. **Find range** — track min and max of collected values
3. **Reject bad data** — if range < 0.02, user's hand was too far, restart calibration
4. **Set thresholds** — midpoint of range becomes the center, then:
   - `openThreshold = min + range * 0.7` (70% of range)
   - `closeThreshold = min + range * 0.3` (30% of range)

The 30/70 split creates a hysteresis band in the middle so reps don't double-count on the way back.

```
Range of motion:  0.05 ──────────── 0.15
                  |                    |
closeThreshold    |                    |    openThreshold
(30% = 0.08)      |                    |     (70% = 0.12)
                  |                    |
                  |   hysteresis band  |
                  |   (no counting)    |
```

A new exercise might use:
- **Fixed thresholds** — no calibration needed (e.g., "hold arm up for 3 seconds")
- **Shorter calibration** — 2-3 seconds instead of 5
- **Guided calibration** — user follows on-screen pose instructions

### 5. Rep Counting (`countRep`)

A state machine that decides when a rep is complete. Current:

```
State: closed ──[avg > openThreshold]──> State: open ──[avg < closeThreshold]──> State: closed → +1 rep
```

Key rules:
- Only counts full cycles (closed → open → closed)
- The hysteresis band prevents false counts during transitions
- `repOpenTimeRef` tracks when the "open" state started (currently unused but available for duration-based counting)

A new exercise might:
- Count peaks (each time value crosses above a threshold)
- Count holds (stay above threshold for X milliseconds)
- Count range (total distance traveled)
- Be time-based (how many reps in 30 seconds)

### 6. Target & Flow (`target`)

How many reps and what happens when done.

Current:
- 10 reps per side (right hand, then left hand)
- After both hands hit 10, show "Great job! Both hands complete!"
- "Save & Restart" button to end or replay

### 7. Save Mode (`mode`)

When a session is saved to localStorage, it gets a `mode` field:

```js
const session = { date: new Date().toISOString(), mode: 'hand' };
```

This string identifies what exercise was done. New exercises get new mode strings like `'face'`, `'squat'`, etc.

## How to Add a New Exercise — Checklist

When you're ready to add a new exercise type (face, pose, etc.), here's what changes:

### Step 1: Add the model
- Import the right MediaPipe landmarker (`FaceLandmarker`, `PoseLandmarker`)
- Set the model URL and options
- Store the reference in a new ref (e.g., `faceLandmarkerRef`)

### Step 2: Define the skeleton
- Create a new constant array of `[a, b]` pairs for the landmarks you want to draw
- Pick landmark indices from the new model's documentation

### Step 3: Write the measurement function
- Decide which landmarks matter
- Write the formula (distance, angle, ratio)
- Return a single number

### Step 4: Wire calibration into detectFrame
- Add the calibration collection logic (currently lines 237-283)
- Adjust timing/thresholds for the new exercise
- Update calibration messages to be exercise-specific

### Step 5: Wire rep counting into detectFrame
- Add the state machine (currently lines 287-327)
- Adjust thresholds and transitions
- Update the rep target if different from 10

### Step 6: Update saveSession
- Add the new mode string
- Store exercise-specific data (e.g., right vs left doesn't apply to face)

### Step 7: Update the UI
- Show the right skeleton on canvas
- Show exercise-specific calibration messages
- Show exercise-specific instructions in the top bar
- Update rep display (face exercise has no left/right split)

## Session Data Format

Sessions are stored in localStorage as JSON arrays:

```json
[
  {
    "date": "2026-10-10T12:00:00.000Z",
    "mode": "hand",
    "rightReps": 10,
    "leftReps": 10
  },
  {
    "date": "2026-10-11T09:00:00.000Z",
    "mode": "face",
    "reps": 15
  }
]
```

Each exercise type can store its own fields. The ProgressPage reads whatever is in `mode` and displays accordingly.

## Removed Exercise: Face Tracking

Face tracking was removed from the working tree in commit `2330ad6` but the code still exists in git history. If you want to re-add it, here are the specifics:

**Model**: `FaceLandmarker` (468 points), loaded from:
```
https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
```

**Two metrics were tracked simultaneously:**

### Symmetry (eye open ratio comparison)
Uses 4 landmarks — left eye (159 upper, 145 lower), right eye (386 upper, 374 lower):
```js
const leftEyeOpen = (landmarks[159].y - landmarks[145].y) * 100;
const rightEyeOpen = (landmarks[386].y - landmarks[374].y) * 100;
let rawSym = 100 - Math.abs(leftEyeOpen - rightEyeOpen) * 5;
rawSym = Math.max(0, Math.min(100, Math.round(rawSym)));
```
10-frame moving average smoothing (`symmetryHistoryRef`).

### Smile (mouth vertical opening)
Uses 2 landmarks — upper lip (13), lower lip (14):
```js
let rawSmile = (landmarks[13].y - landmarks[14].y) / 0.15 * 100;
rawSmile = Math.max(0, Math.min(100, Math.round(rawSmile)));
```
10-frame moving average smoothing (`smileHistoryRef`).

**Session data**: stored as `mode: 'face'` with `symmetryScore` and `smileScore` fields.

**Key difference from hand**: face has no left/right side split, no rep counting — it scores continuously and stores an average score at the end.

## Future: Config-Driven Exercises

If you want to make exercises fully configurable (no code changes to add new ones), you'd move to a data-driven approach:

```js
// Hypothetical future config
const EXERCISES = {
  hand: {
    model: 'hand_landmarker',
    skeleton: [[0,1], [1,2], ...],
    measurement: (landmarks) => { /* avg fingertip distance */ },
    calibration: { duration: 5000, rejectMinRange: 0.02 },
    repCounting: { openThreshold: 0.7, closeThreshold: 0.3 },
    target: { right: 10, left: 10 },
    messages: { calib: 'Move hand open and closed', done: 'Both hands complete!' }
  },
  face: {
    model: 'face_landmarker',
    skeleton: [...],
    measurement: (landmarks) => { /* mouth distance */ },
    calibration: { duration: 3000, rejectMinRange: 0.01 },
    repCounting: { threshold: 0.5 },
    target: { reps: 15 },
    messages: { calib: 'Open your mouth wide', done: 'Great job!' }
  }
};
```

This would be a bigger refactor — the current hardcoded approach is fine for 2-3 exercises. When you hit that limit, it's time to extract this config pattern.
