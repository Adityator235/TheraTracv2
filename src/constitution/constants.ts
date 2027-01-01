/**
 * TheraTrac constitution constants — Constitution Article 5.
 *
 * Every numerical constant governing TheraTrac is defined exclusively in this
 * file. Magic numbers in component or hook files are a constitution violation.
 * Values are sourced from .specify/memory/constitution.md (v1.0.0).
 */

// ─── Hand Tracking (6) ───────────────────────────────────────────────

/** Number of hand landmarks. */
export const HAND_LANDMARK_COUNT = 21;

/** Minimum confidence for hand landmark detection. */
export const HAND_CONFIDENCE_THRESHOLD = 0.7;

/** Fingertip-to-palm ratio for the open hand state. */
export const HAND_STATE_OPEN_THRESHOLD = 0.35;

/** Fingertip-to-palm ratio for the closed hand state. */
export const HAND_STATE_CLOSED_THRESHOLD = 0.15;

/** Thumb-to-index distance for the pinch state. */
export const HAND_PINCH_THRESHOLD = 0.05;

/** Equal weighting for both hands in bilateral comparison. */
export const BILATERAL_SYMMETRY_WEIGHT = 1.0;

// ─── Face Tracking (8) ───────────────────────────────────────────────

/** Number of face landmarks. */
export const FACE_LANDMARK_COUNT = 468;

/** Minimum confidence for face landmark detection. */
export const FACE_CONFIDENCE_THRESHOLD = 0.7;

/** Left mouth corner landmark index. */
export const MOUTH_CORNER_LEFT_INDEX = 287;

/** Right mouth corner landmark index. */
export const MOUTH_CORNER_RIGHT_INDEX = 57;

/** Nose bridge top landmark index. */
export const NOSE_BRIDGE_TOP_INDEX = 6;

/** Nose bridge bottom landmark index. */
export const NOSE_BRIDGE_BOTTOM_INDEX = 197;

/** Minimum symmetry score. */
export const SYMMETRY_SCORE_FLOOR = 0;

/** Maximum symmetry score. */
export const SYMMETRY_SCORE_CEILING = 100;

// ─── Calibration (3) ─────────────────────────────────────────────────

/** Calibration window duration in milliseconds. */
export const CALIBRATION_DURATION_MS = 10000;

/** Calibration sample rate in milliseconds. */
export const CALIBRATION_SAMPLE_RATE_MS = 100;

/** Reps require this fraction of the personal maximum range. */
export const CALIBRATION_THRESHOLD_PERCENTAGE = 0.75;

// ─── Fatigue Detection (3) ───────────────────────────────────────────

/** First reps that establish the baseline velocity. */
export const FATIGUE_BASELINE_REP_COUNT = 5;

/** Reps this much slower than baseline trigger a fatigue warning. */
export const FATIGUE_TIME_THRESHOLD_MULTIPLIER = 1.5;

/** Range reduction fraction that triggers a fatigue warning. */
export const FATIGUE_RANGE_DEGRADATION_THRESHOLD = 0.30;

// ─── Accessibility (4) ───────────────────────────────────────────────

/** Minimum touch target size in pixels. */
export const MINIMUM_TOUCH_TARGET_PX = 48;

/** Minimum body font size in pixels. */
export const MINIMUM_FONT_SIZE_PX = 18;

/** WCAG 2.1 AAA contrast ratio for normal text. */
export const WCAG_AAA_CONTRAST_NORMAL = 7.0;

/** WCAG 2.1 AAA contrast ratio for large text. */
export const WCAG_AAA_CONTRAST_LARGE = 4.5;

// ─── Animation (3) ───────────────────────────────────────────────────

/** Framer Motion spring stiffness. */
export const ANIMATION_SPRING_STIFFNESS = 300;

/** Framer Motion spring damping. */
export const ANIMATION_SPRING_DAMPING = 30;

/** Target animation frame rate. */
export const TARGET_FRAME_RATE = 60;

// ─── Identity (2) ─────────────────────────────────────────────────────

/** localStorage key for the anonymous token (constitution key registry). */
export const TOKEN_STORAGE_KEY = 'theratrac_token';

/** Strict canonical lowercase RFC-4122 UUID v4 pattern — exactly what crypto.randomUUID() produces (FR-008; clarification Q2). */
export const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// ─── Health Settings (1) ─────────────────────────────────────────────

/** localStorage key for health settings (constitution key registry — Amendment 001). */
export const HEALTH_STORAGE_KEY = 'theratrac_health';